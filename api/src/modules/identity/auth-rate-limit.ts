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

export function extractClientIp(request: RateLimitedRequest): string {
  // Rely exclusively on Express req.ip (computed from TRUST_PROXY), never raw X-Forwarded-For.
  const rawIp = (request.ip || request.socket?.remoteAddress || '').trim();
  if (!rawIp) return 'unknown';
  return rawIp.startsWith('::ffff:') ? rawIp.slice(7) : rawIp;
}

@Injectable()
export class AuthRateLimitService {
  private readonly buckets = new Map<string, WindowCounter>();
  private readonly policies: Record<AuthRateLimitBucket, BucketPolicy>;
  private readonly maxEntries: number;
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
      this.now = () => Date.now();
    } else {
      const options = (configOrOptions ?? {}) as AuthRateLimitOptions;
      this.policies = {
        register: options.policies?.register ?? DEFAULT_POLICIES.register,
        login: options.policies?.login ?? DEFAULT_POLICIES.login,
        refresh: options.policies?.refresh ?? DEFAULT_POLICIES.refresh,
      };
      this.maxEntries = options.maxEntries ?? DEFAULT_MAX_ENTRIES;
      this.now = options.now ?? (() => Date.now());
    }
  }

  consume(bucket: AuthRateLimitBucket, clientKey: string): RateLimitDecision {
    const policy = this.policies[bucket];
    const currentTime = this.now();
    const key = `${bucket}:${clientKey}`;
    const existing = this.buckets.get(key);

    if (!existing || currentTime >= existing.resetAt) {
      if (existing) this.buckets.delete(key);
      this.ensureCapacity(currentTime);
      this.buckets.set(key, { count: 1, resetAt: currentTime + policy.windowMs });
      return {
        allowed: true,
        limit: policy.max,
        remaining: Math.max(0, policy.max - 1),
        retryAfterSeconds: Math.max(1, Math.ceil(policy.windowMs / 1000)),
      };
    }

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

  size(): number {
    return this.buckets.size;
  }

  private ensureCapacity(currentTime: number): void {
    if (this.buckets.size < this.maxEntries) return;

    for (const [entryKey, entry] of this.buckets) {
      if (currentTime >= entry.resetAt) {
        this.buckets.delete(entryKey);
      }
    }

    while (this.buckets.size >= this.maxEntries) {
      const oldestKey = this.buckets.keys().next().value;
      if (oldestKey === undefined) break;
      this.buckets.delete(oldestKey);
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
