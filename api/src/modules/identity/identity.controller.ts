import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { BearerAuthGuard, CurrentAccount } from './access-tokens';
import { Credentials, RefreshTokenRequest, RegisterCustomer } from './dto/auth';
import { AccountRow } from './identity.repository';
import { IdentityService } from './identity.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly identity: IdentityService) {}

  @Post('register')
  register(@Body() body: RegisterCustomer) {
    return this.identity.register(body);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() body: Credentials) {
    return this.identity.login(body);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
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
