import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { TrustProxySetting } from './config/environment';

type ExpressMiddleware = (req: unknown, res: unknown, next: (error?: unknown) => void) => void;
type ExpressParsers = {
  json: (options: { limit: number }) => ExpressMiddleware;
  urlencoded: (options: { extended: boolean; limit: number }) => ExpressMiddleware;
};

// Express is bundled by @nestjs/platform-express; load its scoped parsers without hoisting types.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const expressParsers = require('express') as ExpressParsers;

function parseMoneyAmount(this: { currency?: unknown }, key: string, value: unknown, context?: { source: string }) {
  if (key !== 'amount' || typeof this.currency !== 'string' || typeof value !== 'number' || !context) {
    return value;
  }
  // Validate integer syntax before any rounding and retain the full int64 range.
  if (!/^-?[0-9]{1,19}$/.test(context.source)) return NaN;
  return Number.isSafeInteger(value) ? value : BigInt(context.source);
}

function setNoStoreHeaders(
  _req: unknown,
  res: { setHeader: (name: string, value: string) => void },
  next: () => void,
) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Pragma', 'no-cache');
  next();
}

export async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule.forRoot());
  const config = app.get(ConfigService);
  const trustProxy = config.get<TrustProxySetting>('TRUST_PROXY') ?? false;
  const authBodyLimitBytes = config.get<number>('AUTH_BODY_LIMIT_BYTES') ?? 4096;

  app.set('trust proxy', trustProxy);
  app.use(helmet());
  // Register CORS before auth body parsers so 413 responses remain readable by browser origins.
  app.enableCors({
    origin: config.get<string[]>('CORS_ORIGINS') ?? [],
    exposedHeaders: ['WWW-Authenticate'],
  });
  app.use('/api/v1/auth', setNoStoreHeaders);
  app.use('/api/v1/me', setNoStoreHeaders);
  app.use('/api/v1/auth', expressParsers.json({ limit: authBodyLimitBytes }));
  app.use('/api/v1/auth', expressParsers.urlencoded({ extended: true, limit: authBodyLimitBytes }));
  app.useBodyParser('json', { limit: '100kb', reviver: parseMoneyAmount });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  return app;
}
