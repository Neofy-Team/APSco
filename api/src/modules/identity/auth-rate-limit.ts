import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Optional,
  SetMetadata,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { isIP } from 'node:net';

export type AuthRateLimitBucket = 'register' | 'login' | 'refresh';

export const AUTH_RATE_LIMIT_BUCKET = 'authRateLimitBucket';
export const AuthRateLimit = (bucket: AuthRateLimitBucket) => SetMetadata(AUTH_RATE_LIMIT_BUCKET, bucket);

type BucketPolicy = {
  max: number;
  windowMs: number;
};

type WindowCounter = {
  count: number;
  resetAt: number;
};

export type RateLimitDecision = {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
};

export type AuthRateLimitOptions = {
  policies?: Partial<Record<AuthRateLimitBucket, BucketPolicy>>;
  maxEntries?: number;
  maxExpiryScan?: number;
  now?: () => number;
};

type RateLimitedRequest = {
  ip?: string;
  socket?: { remoteAddress?: string | undefined };
};

type RateLimitedResponse = {
  getHeader?: (name: string) => unknown;
  setHeader: (name: string, value: string) => void;
};

const DEFAULT_POLICIES: Record<AuthRateLimitBucket, BucketPolicy> = {
  register: { max: 10, windowMs: 60_000 },
  login: { max: 10, windowMs: 60_000 },
  refresh: { max: 30, windowMs: 60_000 },
};

const DEFAULT_MAX_ENTRIES = 10_000;
const DEFAULT_MAX_EXPIRY_SCAN = 16;

function parseIpv6Side(side: string): number[] {
  if (!side) return [];
  const parts = side.split(':');
  const hextets: number[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (i === parts.length - 1 && part.includes('.')) {
      const octets = part.split('.').map(Number);
      hextets.push((octets[0] << 8) | octets[1], (octets[2] << 8) | octets[3]);
    } else {
      hextets.push(Number.parseInt(part, 16));
    }
  }
  return hextets;
}

function formatCanonicalIpv6(hextets: number[]): string {
  let bestStart = -1;
  let bestLength = 0;
  let runStart = -1;
  let runLength = 0;

  for (let i = 0; i < hextets.length; i += 1) {
    if (hextets[i] === 0) {
      if (runStart === -1) runStart = i;
      runLength += 1;
      if (runLength > bestLength) {
        bestStart = runStart;
        bestLength = runLength;
      }
    } else {
      runStart = -1;
      runLength = 0;
    }
  }

  if (bestLength < 2) {
    return hextets.map(h => h.toString(16)).join(':');
  }

  const left = hextets.slice(0, bestStart).map(h => h.toString(16)).join(':');
  const right = hextets.slice(bestStart + bestLength).map(h => h.toString(16)).join(':');
  return `${left}::${right}`;
}

export function canonicalizeIp(rawIp: string): string {
  const trimmed = rawIp.trim();
  if (!trimmed) return 'unknown';

  const zoneIndex = trimmed.indexOf('%');
  const address = zoneIndex === -1 ? trimmed : trimmed.slice(0, zoneIndex);
  const zone = zoneIndex === -1 ? '' : trimmed.slice(zoneIndex);

  const family = isIP(address);
  if (family === 4) return address;
  if (family !== 6) return trimmed;

  const compressionIndex = address.indexOf('::');
  let hextets: number[];
  if (compressionIndex === -1) {
    hextets = parseIpv6Side(address);
  } else {
    const left = parseIpv6Side(address.slice(0, compressionIndex));
    const right = parseIpv6Side(address.slice(compressionIndex + 2));
    const zeros = new Array<number>(8 - left.length - right.length).fill(0);
    hextets = [...left, ...zeros, ...right];
  }

  // Collapse IPv4-mapped IPv6 (::ffff:0:0/96) to canonical IPv4 regardless of hex or dotted spelling.
  if (
    hextets[0] === 0 &&
    hextets[1] === 0 &&
    hextets[2] === 0 &&
    hextets[3] === 0 &&
    hextets[4] === 0 &&
    hextets[5] === 0xffff
  ) {
    const a = (hextets[6] >> 8) & 0xff;
    const b = hextets[6] & 0xff;
    const c = (hextets[7] >> 8) & 0xff;
    const d = hextets[7] & 0xff;
    return `${a}.${b}.${c}.${d}`;
  }

  return `${formatCanonicalIpv6(hextets)}${zone}`;
}

export function extractClientIp(request: RateLimitedRequest): string {
  // Rely exclusively on Express req.ip (computed from TRUST_PROXY), never raw X-Forwarded-For.
  const rawIp = request.ip || request.socket?.remoteAddress || '';
  return canonicalizeIp(rawIp);
}

@Injectable()
export class AuthRateLimitService {
  // Per-bucket insertion order equals ascending resetAt order because each bucket uses one windowMs.
  private readonly buckets: Record<AuthRateLimitBucket, Map<string, WindowCounter>> = {
    register: new Map(),
    login: new Map(),
    refresh: new Map(),
  };
  private readonly policies: Record<AuthRateLimitBucket, BucketPolicy>;
  private readonly maxEntries: number;
  private readonly maxExpiryScan: number;
  private readonly now: () => number;

  constructor(
    @Optional() @Inject(ConfigService) configOrOptions?: ConfigService | AuthRateLimitOptions,
  ) {
    if (configOrOptions && typeof (configOrOptions as ConfigService).get === 'function') {
      const config = configOrOptions as ConfigService;
      this.policies = {
        register: {
          max: config.get<number>('AUTH_REGISTER_RATE_LIMIT_MAX') ?? DEFAULT_POLICIES.register.max,
          windowMs: (config.get<number>('AUTH_REGISTER_RATE_LIMIT_WINDOW_SECONDS') ?? 60) * 1000,
        },
        login: {
          max: config.get<number>('AUTH_LOGIN_RATE_LIMIT_MAX') ?? DEFAULT_POLICIES.login.max,
          windowMs: (config.get<number>('AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS') ?? 60) * 1000,
        },
        refresh: {
          max: config.get<number>('AUTH_REFRESH_RATE_LIMIT_MAX') ?? DEFAULT_POLICIES.refresh.max,
          windowMs: (config.get<number>('AUTH_REFRESH_RATE_LIMIT_WINDOW_SECONDS') ?? 60) * 1000,
        },
      };
      this.maxEntries = DEFAULT_MAX_ENTRIES;
      this.maxExpiryScan = DEFAULT_MAX_EXPIRY_SCAN;
      this.now = () => Date.now();
    } else {
      const options = (configOrOptions ?? {}) as AuthRateLimitOptions;
      this.policies = {
        register: options.policies?.register ?? DEFAULT_POLICIES.register,
        login: options.policies?.login ?? DEFAULT_POLICIES.login,
        refresh: options.policies?.refresh ?? DEFAULT_POLICIES.refresh,
      };
      this.maxEntries = options.maxEntries ?? DEFAULT_MAX_ENTRIES;
      this.maxExpiryScan = options.maxExpiryScan ?? DEFAULT_MAX_EXPIRY_SCAN;
      this.now = options.now ?? (() => Date.now());
    }
  }

  consume(bucket: AuthRateLimitBucket, clientKey: string): RateLimitDecision {
    const policy = this.policies[bucket];
    const currentTime = this.now();
    const bucketMap = this.buckets[bucket];
    const existing = bucketMap.get(clientKey);

    if (existing && currentTime < existing.resetAt) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - currentTime) / 1000));
      if (existing.count >= policy.max) {
        return {
          allowed: false,
          limit: policy.max,
          remaining: 0,
          retryAfterSeconds,
        };
      }
      existing.count += 1;
      return {
        allowed: true,
        limit: policy.max,
        remaining: Math.max(0, policy.max - existing.count),
        retryAfterSeconds,
      };
    }

    if (existing) {
      bucketMap.delete(clientKey);
    }

    this.pruneExpiredHead(bucketMap, currentTime);

    if (bucketMap.size >= this.maxEntries) {
      // Preserve active windows at capacity; fail closed until the earliest active window expires.
      const oldest = bucketMap.values().next().value;
      const retryAfterSeconds = oldest
        ? Math.max(1, Math.ceil((oldest.resetAt - currentTime) / 1000))
        : Math.max(1, Math.ceil(policy.windowMs / 1000));
      return {
        allowed: false,
        limit: policy.max,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    bucketMap.set(clientKey, { count: 1, resetAt: currentTime + policy.windowMs });
    return {
      allowed: true,
      limit: policy.max,
      remaining: Math.max(0, policy.max - 1),
      retryAfterSeconds: Math.max(1, Math.ceil(policy.windowMs / 1000)),
    };
  }

  size(bucket?: AuthRateLimitBucket): number {
    if (bucket) return this.buckets[bucket].size;
    return this.buckets.register.size + this.buckets.login.size + this.buckets.refresh.size;
  }

  private pruneExpiredHead(bucketMap: Map<string, WindowCounter>, currentTime: number): void {
    let scanned = 0;
    for (const [entryKey, entry] of bucketMap) {
      if (scanned >= this.maxExpiryScan || currentTime < entry.resetAt) {
        break;
      }
      bucketMap.delete(entryKey);
      scanned += 1;
    }
  }
}

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  constructor(
    private readonly rateLimit: AuthRateLimitService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const bucket = this.reflector.getAllAndOverride<AuthRateLimitBucket | undefined>(AUTH_RATE_LIMIT_BUCKET, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!bucket) return true;

    const http = context.switchToHttp();
    const request = http.getRequest<RateLimitedRequest>();
    const response = http.getResponse<RateLimitedResponse>();
    const decision = this.rateLimit.consume(bucket, extractClientIp(request));

    if (!decision.allowed) {
      response.setHeader('Retry-After', String(decision.retryAfterSeconds));
      const existingExposed = response.getHeader?.('Access-Control-Expose-Headers');
      if (existingExposed) {
        const exposed = String(existingExposed);
        if (!/\bRetry-After\b/i.test(exposed)) {
          response.setHeader('Access-Control-Expose-Headers', `${exposed}, Retry-After`);
        }
      } else {
        response.setHeader('Access-Control-Expose-Headers', 'Retry-After');
      }
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: 'Too Many Requests',
          message: 'Too many authentication requests, please try again later',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}
