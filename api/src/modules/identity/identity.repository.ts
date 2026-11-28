import { Injectable } from '@nestjs/common';
import { PoolClient } from 'pg';
import { Database } from '../../database/database.module';

export type AccountRole = 'customer' | 'admin';

export type AccountRow = {
  id: string;
  email: string;
  name: string;
  role: AccountRole;
};

export type LoginAccountRow = AccountRow & {
  passwordHash: string;
  disabledAt: Date | null;
};

export type RotateRefreshTokenResult =
  | { rotated: true; accountId: string }
  | { rotated: false; reason: 'unknown' | 'expired' | 'revoked' | 'reused' | 'disabled' };

const publicAccountColumns = 'id, email, name, role';

async function runInTransaction<T>(database: Database, action: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await database.connect();
  try {
    await client.query('BEGIN');
    const result = await action(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function lockRefreshTokenFamily(client: PoolClient, familyId: string): Promise<void> {
  // Serialize all refresh-family state checks and mutations with one transaction-scoped advisory lock.
  await client.query(
    `SELECT pg_advisory_xact_lock(
       ('x' || substr(md5('account_refresh_tokens:' || $1::uuid::text), 1, 8))::bit(32)::int,
       ('x' || substr(md5('account_refresh_tokens:' || $1::uuid::text), 9, 8))::bit(32)::int
     )`,
    [familyId],
  );
}

@Injectable()
export class IdentityRepository {
  constructor(private readonly database: Database) {}

  async createCustomerAccount(params: { email: string; name: string; passwordHash: string }): Promise<AccountRow> {
    const { rows: [account] } = await this.database.query<AccountRow>(
      `INSERT INTO accounts (email, name, password_hash, role)
       VALUES ($1, $2, $3, 'customer')
       RETURNING ${publicAccountColumns}`,
      [params.email, params.name, params.passwordHash],
    );
    return account;
  }

  async findAccountForLogin(email: string): Promise<LoginAccountRow | undefined> {
    const { rows: [account] } = await this.database.query<LoginAccountRow>(
      `SELECT id, email, name, role, password_hash AS "passwordHash", disabled_at AS "disabledAt"
       FROM accounts
       WHERE lower(email) = lower($1)`,
      [email],
    );
    return account;
  }

  async issueSessionTokens(params: {
    accountId: string;
    familyId: string;
    accessTokenHash: Buffer;
    accessTtlSeconds: number;
    refreshTokenHash: Buffer;
    refreshTtlSeconds: number;
  }): Promise<void> {
    await runInTransaction(this.database, async client => {
      await lockRefreshTokenFamily(client, params.familyId);
      await client.query(
        `INSERT INTO account_access_tokens (token_hash, account_id, expires_at)
         VALUES ($1, $2, now() + ($3 * interval '1 second'))`,
        [params.accessTokenHash, params.accountId, params.accessTtlSeconds],
      );
      await client.query(
        `INSERT INTO account_refresh_tokens (token_hash, account_id, family_id, expires_at)
         VALUES ($1, $2, $3, now() + ($4 * interval '1 second'))`,
        [params.refreshTokenHash, params.accountId, params.familyId, params.refreshTtlSeconds],
      );
    });
  }

  async rotateRefreshToken(params: {
    currentRefreshHash: Buffer;
    newAccessHash: Buffer;
    accessTtlSeconds: number;
    newRefreshHash: Buffer;
    refreshTtlSeconds: number;
  }): Promise<RotateRefreshTokenResult> {
    return runInTransaction(this.database, async client => {
      const { rows: [tokenFamily] } = await client.query<{ familyId: string }>(
        `SELECT family_id AS "familyId"
         FROM account_refresh_tokens
         WHERE token_hash = $1`,
        [params.currentRefreshHash],
      );

      if (!tokenFamily) return { rotated: false, reason: 'unknown' };

      await lockRefreshTokenFamily(client, tokenFamily.familyId);

      // Recheck and update state only after acquiring the family lock so concurrent
      // rotation and replay revocation observe committed family rows.
      const { rows: [consumed] } = await client.query<{ accountId: string; familyId: string }>(
        `UPDATE account_refresh_tokens AS rt
         SET used_at = now()
         FROM accounts AS account
         WHERE rt.token_hash = $1
           AND rt.account_id = account.id
           AND account.disabled_at IS NULL
           AND rt.used_at IS NULL
           AND rt.revoked_at IS NULL
           AND rt.expires_at > now()
         RETURNING rt.account_id AS "accountId", rt.family_id AS "familyId"`,
        [params.currentRefreshHash],
      );

      if (consumed) {
        await client.query(
          `INSERT INTO account_access_tokens (token_hash, account_id, expires_at)
           VALUES ($1, $2, now() + ($3 * interval '1 second'))`,
          [params.newAccessHash, consumed.accountId, params.accessTtlSeconds],
        );
        await client.query(
          `INSERT INTO account_refresh_tokens (token_hash, account_id, family_id, expires_at)
           VALUES ($1, $2, $3, now() + ($4 * interval '1 second'))`,
          [params.newRefreshHash, consumed.accountId, consumed.familyId, params.refreshTtlSeconds],
        );
        return { rotated: true, accountId: consumed.accountId };
      }

      const { rows: [existing] } = await client.query<{
        familyId: string;
        usedAt: Date | null;
        revokedAt: Date | null;
        expired: boolean;
        disabledAt: Date | null;
      }>(
        `SELECT rt.family_id AS "familyId",
                rt.used_at AS "usedAt",
                rt.revoked_at AS "revokedAt",
                (rt.expires_at <= now()) AS expired,
                account.disabled_at AS "disabledAt"
         FROM account_refresh_tokens AS rt
         JOIN accounts AS account ON account.id = rt.account_id
         WHERE rt.token_hash = $1`,
        [params.currentRefreshHash],
      );

      if (!existing) return { rotated: false, reason: 'unknown' };

      if (existing.usedAt !== null) {
        await client.query(
          `UPDATE account_refresh_tokens
           SET revoked_at = COALESCE(revoked_at, now())
           WHERE family_id = $1 AND revoked_at IS NULL`,
          [existing.familyId],
        );
        return { rotated: false, reason: 'reused' };
      }

      if (existing.disabledAt !== null) return { rotated: false, reason: 'disabled' };
      if (existing.revokedAt !== null) return { rotated: false, reason: 'revoked' };
      if (existing.expired) return { rotated: false, reason: 'expired' };
      return { rotated: false, reason: 'revoked' };
    });
  }
}
