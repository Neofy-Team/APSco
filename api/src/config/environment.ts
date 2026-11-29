import { isIP } from 'node:net';

const oneYearSeconds = 31_536_000;
const oneDaySeconds = 86_400;

function parseBoundedInt(value: unknown, fallback: number, min: number, max: number, name: string) {
  const raw = value === undefined || value === '' ? fallback : Number(value);
  if (!Number.isInteger(raw) || raw < min || raw > max) {
    throw new Error(`Invalid ${name}`);
  }
  return raw;
}

function isExplicitIpOrCidr(entry: string): boolean {
  const slashIndex = entry.indexOf('/');
  if (slashIndex === -1) return isIP(entry) !== 0;

  const ip = entry.slice(0, slashIndex);
  const prefixText = entry.slice(slashIndex + 1);
  if (!/^[0-9]{1,3}$/.test(prefixText)) return false;

  const family = isIP(ip);
  const prefix = Number(prefixText);
  if (prefixText !== String(prefix)) return false;
  // Reject /0 ranges so TRUST_PROXY can never match every source address.
  if (family === 4) return prefix >= 1 && prefix <= 32;
  if (family === 6) return prefix >= 1 && prefix <= 128;
  return false;
}

export type TrustProxySetting = false | string | string[];

function parseTrustProxy(value: unknown): TrustProxySetting {
  if (value === undefined || value === '' || value === false) return false;
  if (value === true) throw new Error('Invalid TRUST_PROXY');

  const trimmed = String(value).trim();
  if (!trimmed || trimmed === 'false') return false;
  if (trimmed === 'true' || /^[0-9]+$/.test(trimmed)) {
    throw new Error('Invalid TRUST_PROXY');
  }

  const entries = trimmed.split(',').map(entry => entry.trim()).filter(Boolean);
  if (entries.length === 0 || !entries.every(entry => entry === 'loopback' || isExplicitIpOrCidr(entry))) {
    throw new Error('Invalid TRUST_PROXY');
  }
  return entries.length === 1 ? entries[0] : entries;
}

function parseHost(value: unknown): string {
  const host = value === undefined || value === '' ? '127.0.0.1' : String(value).trim();
  if (isIP(host) === 0) throw new Error('Invalid HOST');
  return host;
}

export function validateEnvironment(env: Record<string, unknown>) {
  const host = parseHost(env.HOST);
  const port = Number(env.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
  const databaseUrl = String(env.DATABASE_URL ?? '');
  if (!/^postgres(ql)?:\/\//.test(databaseUrl)) throw new Error('DATABASE_URL must be a PostgreSQL URL');
  const nodeEnv = String(env.NODE_ENV ?? 'development');
  if (!['development', 'test', 'production'].includes(nodeEnv)) throw new Error('Invalid NODE_ENV');
  const origins = String(env.CORS_ORIGINS ?? '').split(',').map(v => v.trim()).filter(Boolean);
  for (const origin of origins) {
    const url = new URL(origin);
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin) throw new Error('CORS_ORIGINS must contain exact HTTP origins');
  }
  const currency = String(env.CHECKOUT_CURRENCY ?? '');
  if (currency && !/^[A-Z]{3}$/.test(currency)) throw new Error('Invalid CHECKOUT_CURRENCY');

  const accessTokenTtlSeconds = parseBoundedInt(env.ACCESS_TOKEN_TTL_SECONDS, 900, 1, oneYearSeconds, 'ACCESS_TOKEN_TTL_SECONDS');
  const refreshTokenTtlSeconds = parseBoundedInt(env.REFRESH_TOKEN_TTL_SECONDS, 2_592_000, 1, oneYearSeconds, 'REFRESH_TOKEN_TTL_SECONDS');
  const trustProxy = parseTrustProxy(env.TRUST_PROXY);

  const authRegisterRateLimitMax = parseBoundedInt(env.AUTH_REGISTER_RATE_LIMIT_MAX, 10, 1, 100_000, 'AUTH_REGISTER_RATE_LIMIT_MAX');
  const authRegisterRateLimitWindowSeconds = parseBoundedInt(
    env.AUTH_REGISTER_RATE_LIMIT_WINDOW_SECONDS,
    60,
    1,
    oneDaySeconds,
    'AUTH_REGISTER_RATE_LIMIT_WINDOW_SECONDS',
  );
  const authLoginRateLimitMax = parseBoundedInt(env.AUTH_LOGIN_RATE_LIMIT_MAX, 10, 1, 100_000, 'AUTH_LOGIN_RATE_LIMIT_MAX');
  const authLoginRateLimitWindowSeconds = parseBoundedInt(
    env.AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS,
    60,
    1,
    oneDaySeconds,
    'AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS',
  );
  const authRefreshRateLimitMax = parseBoundedInt(env.AUTH_REFRESH_RATE_LIMIT_MAX, 30, 1, 100_000, 'AUTH_REFRESH_RATE_LIMIT_MAX');
  const authRefreshRateLimitWindowSeconds = parseBoundedInt(
    env.AUTH_REFRESH_RATE_LIMIT_WINDOW_SECONDS,
    60,
    1,
    oneDaySeconds,
    'AUTH_REFRESH_RATE_LIMIT_WINDOW_SECONDS',
  );
  const authBodyLimitBytes = parseBoundedInt(env.AUTH_BODY_LIMIT_BYTES, 4096, 256, 65_536, 'AUTH_BODY_LIMIT_BYTES');
  const argon2MaxConcurrency = parseBoundedInt(env.ARGON2_MAX_CONCURRENCY, 4, 1, 64, 'ARGON2_MAX_CONCURRENCY');
  const argon2MaxQueue = parseBoundedInt(env.ARGON2_MAX_QUEUE, 32, 0, 1000, 'ARGON2_MAX_QUEUE');

  return {
    ...env,
    HOST: host,
    PORT: port,
    DATABASE_URL: databaseUrl,
    NODE_ENV: nodeEnv,
    CORS_ORIGINS: origins,
    CHECKOUT_CURRENCY: currency || undefined,
    ACCESS_TOKEN_TTL_SECONDS: accessTokenTtlSeconds,
    REFRESH_TOKEN_TTL_SECONDS: refreshTokenTtlSeconds,
    TRUST_PROXY: trustProxy,
    AUTH_REGISTER_RATE_LIMIT_MAX: authRegisterRateLimitMax,
    AUTH_REGISTER_RATE_LIMIT_WINDOW_SECONDS: authRegisterRateLimitWindowSeconds,
    AUTH_LOGIN_RATE_LIMIT_MAX: authLoginRateLimitMax,
    AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS: authLoginRateLimitWindowSeconds,
    AUTH_REFRESH_RATE_LIMIT_MAX: authRefreshRateLimitMax,
    AUTH_REFRESH_RATE_LIMIT_WINDOW_SECONDS: authRefreshRateLimitWindowSeconds,
    AUTH_BODY_LIMIT_BYTES: authBodyLimitBytes,
    ARGON2_MAX_CONCURRENCY: argon2MaxConcurrency,
    ARGON2_MAX_QUEUE: argon2MaxQueue,
  };
}
