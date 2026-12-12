import { Type } from 'class-transformer';
import { IsIn, IsInt, IsString, IsUrl, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';

export const platforms = ['instagram','tiktok','youtube','facebook'];
const optional = () => ValidateIf((_, value) => value !== undefined);
const webUrl = () => IsUrl({ protocols: ['https','http'], require_protocol: true, disallow_auth: true });

export class ProfilePatch {
 @optional() @IsString() @Matches(/\S/) @MaxLength(160) displayName?: string;
 @optional() @IsString() @MaxLength(2000) bio?: string;
 @optional() @IsString() @MaxLength(120) location?: string;
 @optional() @webUrl() @MaxLength(500) avatarUrl?: string;
 @optional() @IsIn(platforms) mainPlatform?: string;
 @optional() @Matches(/^[a-z0-9._]{3,24}$/) username?: string;
 @optional() @Matches(/\S/) @MaxLength(100) category?: string;
 @optional() @Matches(/\S/) @MaxLength(100) industry?: string;
 @optional() @webUrl() @MaxLength(500) website?: string;
}

export class Social {
 @webUrl() @MaxLength(500) url!: string;
}

export class Listing {
 @Matches(/\S/) @MaxLength(160) title!: string;
 @IsString() @MaxLength(4000) description!: string;
 @Matches(/\S/) @MaxLength(100) category!: string;
 @IsInt() @Min(0) @Max(2147483647) priceBani!: number;
 @optional() @webUrl() @MaxLength(500) imageUrl?: string;
}

export class Page {
 @optional() @IsString() @MaxLength(100) q?: string;
 @optional() @Matches(/\S/) @MaxLength(100) category?: string;
 @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;
 @Type(() => Number) @IsInt() @Min(0) @Max(1000000) offset = 0;
}

export class MarketQuery extends Page {
 @optional() @IsIn(['product','service']) kind?: string;
 @optional() @Type(() => Number) @IsInt() @Min(0) @Max(2147483647) maxPriceBani?: number;
}
