import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { BearerAuthGuard, CurrentAccount } from './access-tokens';
import { AuthRateLimit, AuthRateLimitGuard } from './auth-rate-limit';
import { Credentials, RefreshTokenRequest, RegisterCustomer } from './dto/auth';
import { AccountRow } from './identity.repository';
import { IdentityService } from './identity.service';

@Controller('auth')
@UseGuards(AuthRateLimitGuard)
export class AuthController {
  constructor(private readonly identity: IdentityService) {}

  @Post('register')
  @AuthRateLimit('register')
  register(@Body() body: RegisterCustomer) {
    return this.identity.register(body);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @AuthRateLimit('login')
  login(@Body() body: Credentials) {
    return this.identity.login(body);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @AuthRateLimit('refresh')
  refresh(@Body() body: RefreshTokenRequest) {
    return this.identity.refresh(body);
  }
}

@Controller('me')
export class MeController {
  @Get()
  @UseGuards(BearerAuthGuard)
  getAccount(@CurrentAccount() account: AccountRow) {
    return account;
  }
}
