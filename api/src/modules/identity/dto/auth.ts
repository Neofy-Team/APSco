import { IsEmail, IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { CatalogTextLength } from '../../../common/catalog-validation';

export class RegisterCustomer {
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @CatalogTextLength(1, 120)
  @Matches(/\S/, { message: 'name must not be blank' })
  name!: string;

  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;
}

export class Credentials {
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}

export class RefreshTokenRequest {
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  refreshToken!: string;
}
