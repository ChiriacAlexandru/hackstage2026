import {
  IsBoolean,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
export class GenerateScriptDto {
  @IsUUID() campaignId!: string;
  @IsUUID() productId!: string;
  @IsOptional() @IsUUID() collaborationId?: string | null;
  @IsOptional() @IsString() @MaxLength(3000) additionalInstructions?: string;
}
export class UpdateScriptDto {
  @IsInt() @Min(1) expectedVersion!: number;
  @IsObject() content!: Record<string, unknown>;
}
export class RegenerateScriptDto {
  @IsOptional() @IsInt() @Min(0) expectedVersion?: number;
  @IsOptional() @IsString() @MaxLength(3000) additionalInstructions?: string;
  @IsBoolean() preserveManualChanges!: boolean;
}
export class GenerateVideoDto {
  @IsUUID() collaborationId!: string;
  @IsInt() @Min(1) scriptVersion!: number;
}
export class RestoreDto {
  @IsInt() @Min(1) expectedVersion!: number;
}
export class VersionParam {
  @IsInt() @Min(1) @Max(100000) version!: number;
}
