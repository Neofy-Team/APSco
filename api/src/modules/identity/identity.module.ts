import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AccessTokens, AdminGuard, BearerAuthGuard } from './access-tokens';
import { AuthRateLimitGuard, AuthRateLimitService } from './auth-rate-limit';
import { BearerChallengeFilter } from './bearer-challenge.filter';
import { AuthController, MeController } from './identity.controller';
import { IdentityRepository } from './identity.repository';
import { IdentityService } from './identity.service';
import { PasswordHasher } from './password-hasher';

@Module({
  controllers: [AuthController, MeController],
  providers: [
    AccessTokens,
    AdminGuard,
    AuthRateLimitGuard,
    AuthRateLimitService,
    BearerAuthGuard,
    IdentityRepository,
    IdentityService,
    PasswordHasher,
    { provide: APP_FILTER, useClass: BearerChallengeFilter },
  ],
  exports: [AccessTokens, AdminGuard, BearerAuthGuard],
})
export class IdentityModule {}
