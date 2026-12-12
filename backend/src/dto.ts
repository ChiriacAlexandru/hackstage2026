import { Equals, IsBoolean, IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
export class EmailDto { @IsEmail() @MaxLength(254) email!: string; }
export class LoginDto extends EmailDto {
 @IsString() @MinLength(1) @MaxLength(128) password!: string;
 @IsOptional() @IsBoolean() remember?: boolean;
}
export class RegistrationDto extends EmailDto {
 @IsString() @MinLength(8) @MaxLength(128) @Matches(/^(?=.*[a-zA-Z])(?=.*\d)/) password!: string;
 @Equals(true) acceptTerms!: boolean;
}
export class BrandDto extends RegistrationDto {
 @IsString() @MinLength(2) @MaxLength(160) companyName!: string;
 @IsString() @MinLength(2) @MaxLength(160) contactName!: string;
 @IsString() @MinLength(1) @MaxLength(100) industry!: string;
 @IsOptional() @IsString() @MaxLength(500) website?: string;
 @IsOptional() @IsBoolean() marketing?: boolean;
}
export class CreatorDto extends RegistrationDto {
 @IsString() @MinLength(2) @MaxLength(160) displayName!: string;
 @Matches(/^[a-z0-9._]{3,24}$/) username!: string;
 @IsIn(['instagram','tiktok','youtube','facebook']) mainPlatform!: string;
 @IsString() @MinLength(1) @MaxLength(100) category!: string;
 @Equals(true) isAdult!: boolean;
}
export class TokenDto { @Matches(/^[a-f0-9]{64}$/) token!: string; }
export class ResetDto extends TokenDto {
 @IsString() @MinLength(8) @MaxLength(128) @Matches(/^(?=.*[a-zA-Z])(?=.*\d)/) password!: string;
}
