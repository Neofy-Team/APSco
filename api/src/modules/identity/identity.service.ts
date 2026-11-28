import { ConflictException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { DatabaseError } from 'pg';
import { BearerUnauthorizedException } from './bearer-challenge.filter';
import { Credentials, RefreshTokenRequest, RegisterCustomer } from './dto/auth';
import { AccountRow, IdentityRepository } from './identity.repository';
import { PasswordHasher } from './password-hasher';

export type AuthTokenPair = {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  refreshToken: string;
};

function generateAccessToken(): string {
  return randomBytes(32).toString('base64url');
}

function generateRefreshToken(): string {
  return randomBytes(48).toString('base64url');
}

function sha256(token: string): Buffer {
  return createHash('sha256').update(token).digest();
}

@Injectable()
export class IdentityService {
  constructor(
    private readonly repository: IdentityRepository,
    private readonly hasher: PasswordHasher,
    private readonly config: ConfigService,
  ) {}

  async register({ email, name, password }: RegisterCustomer): Promise<AccountRow> {
    const passwordHash = await this.hasher.hash(password);
    try {
      return await this.repository.createCustomerAccount({ email, name, passwordHash });
    } catch (error) {
      if (error instanceof DatabaseError && error.code === '23505' && error.constraint === 'accounts_email_unique') {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }
  }

  async login({ email, password }: Credentials): Promise<AuthTokenPair> {
    const account = await this.repository.findAccountForLogin(email);
    if (!account) {
      await this.hasher.verifyDummy(password);
      throw new BearerUnauthorizedException(false);
    }

    const passwordMatches = await this.hasher.verify(account.passwordHash, password);
    if (!passwordMatches || account.disabledAt !== null) {
      throw new BearerUnauthorizedException(false);
    }

    const accessTtlSeconds = this.accessTtlSeconds();
    const refreshTtlSeconds = this.refreshTtlSeconds();
    const accessToken = generateAccessToken();
    const refreshToken = generateRefreshToken();

    await this.repository.issueSessionTokens({
      accountId: account.id,
      familyId: randomUUID(),
      accessTokenHash: sha256(accessToken),
      accessTtlSeconds,
      refreshTokenHash: sha256(refreshToken),
      refreshTtlSeconds,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: accessTtlSeconds,
      refreshToken,
    };
  }

  async refresh({ refreshToken }: RefreshTokenRequest): Promise<AuthTokenPair> {
    const accessTtlSeconds = this.accessTtlSeconds();
    const refreshTtlSeconds = this.refreshTtlSeconds();
    const newAccessToken = generateAccessToken();
    const newRefreshToken = generateRefreshToken();

    const result = await this.repository.rotateRefreshToken({
      currentRefreshHash: sha256(refreshToken),
      newAccessHash: sha256(newAccessToken),
      accessTtlSeconds,
      newRefreshHash: sha256(newRefreshToken),
      refreshTtlSeconds,
    });

    if (!result.rotated) {
      throw new BearerUnauthorizedException(false);
    }

    return {
      accessToken: newAccessToken,
      tokenType: 'Bearer',
      expiresIn: accessTtlSeconds,
      refreshToken: newRefreshToken,
    };
  }

  private accessTtlSeconds(): number {
    return this.config.get<number>('ACCESS_TOKEN_TTL_SECONDS') ?? 900;
  }

  private refreshTtlSeconds(): number {
    return this.config.get<number>('REFRESH_TOKEN_TTL_SECONDS') ?? 2_592_000;
  }
}
