const oneYearSeconds = 31_536_000;

function parsePositiveSeconds(value: unknown, fallback: number, name: string) {
  const raw = value === undefined || value === '' ? fallback : Number(value);
  if (!Number.isInteger(raw) || raw < 1 || raw > oneYearSeconds) {
    throw new Error(`Invalid ${name}`);
  }
  return raw;
}

export function validateEnvironment(env: Record<string, unknown>) {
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
  const accessTokenTtlSeconds = parsePositiveSeconds(env.ACCESS_TOKEN_TTL_SECONDS, 900, 'ACCESS_TOKEN_TTL_SECONDS');
  const refreshTokenTtlSeconds = parsePositiveSeconds(env.REFRESH_TOKEN_TTL_SECONDS, 2_592_000, 'REFRESH_TOKEN_TTL_SECONDS');
  return {
    ...env, PORT: port, DATABASE_URL: databaseUrl, NODE_ENV: nodeEnv, CORS_ORIGINS: origins,
    CHECKOUT_CURRENCY: currency || undefined,
    ACCESS_TOKEN_TTL_SECONDS: accessTokenTtlSeconds,
    REFRESH_TOKEN_TTL_SECONDS: refreshTokenTtlSeconds,
  };
}
