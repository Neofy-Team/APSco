import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Database } from '../../database/database.module';
import { BearerUnauthorizedException } from './bearer-challenge.filter';
import { AccountRow } from './identity.repository';

type AuthenticatedRequest = {
  headers: { authorization?: string };
  account?: AccountRow;
};

@Injectable()
export class AccessTokens {
  constructor(private readonly database: Database) {}

  async authenticate(authorization: string | undefined): Promise<AccountRow> {
    const token = authorization?.match(/^Bearer +([A-Za-z0-9_-]{43})$/i)?.[1];
    if (!token) throw new BearerUnauthorizedException(/^Bearer(?: |$)/i.test(authorization ?? ''));

    const hash = createHash('sha256').update(token).digest();
    const { rows: [account] } = await this.database.query<AccountRow>(
      `SELECT account.id, account.email, account.name, account.role
       FROM account_access_tokens AS token
       JOIN accounts AS account ON account.id = token.account_id
       WHERE token.token_hash = $1
         AND token.expires_at > now()
         AND account.disabled_at IS NULL`,
      [hash],
    );
    if (!account) throw new BearerUnauthorizedException(true);
    return account;
  }

  async requireAdmin(authorization: string | undefined): Promise<AccountRow> {
    const account = await this.authenticate(authorization);
    if (account.role !== 'admin') throw new ForbiddenException('Admin access required');
    return account;
  }
}

@Injectable()
export class BearerAuthGuard implements CanActivate {
  constructor(private readonly tokens: AccessTokens) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    request.account = await this.tokens.authenticate(request.headers.authorization);
    return true;
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly tokens: AccessTokens) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    request.account = await this.tokens.requireAdmin(request.headers.authorization);
    return true;
  }
}

export const CurrentAccount = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AccountRow => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.account!;
  },
);
