import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsNumber, IsString, IsUUID, IsUrl, Length, Matches, Max, Min, ValidateIf } from 'class-validator';

const trim = ({value}: {value: unknown}) => typeof value === 'string' ? value.trim() : value;

export class OfferDto {
  @IsUUID() campaignId!: string;
  @IsUUID() creatorId!: string;
  @Transform(trim) @IsString() @Length(3, 250) service!: string;
  @IsIn(['instagram','youtube','tiktok','facebook']) platform!: string;
  @IsNumber({maxDecimalPlaces: 2}) @Min(300) @Max(9999999999.99) fee!: number;
  @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({strict:true}) deadline!: string;
  @Transform(trim) @IsString() @Length(15, 5000) brief!: string;
}

export class DecisionDto {
  @IsIn(['accept','decline','cancel','submit','revise','approve'])
  action!: 'accept'|'decline'|'cancel'|'submit'|'revise'|'approve';

  @ValidateIf(d => d.action === 'submit')
  @Transform(trim) @Length(1, 2000)
  @IsUrl({protocols:['https'],require_protocol:true,disallow_auth:true},
    {message:'Introdu un link HTTPS valid pentru livrare.'})
  delivery?: string;

  @ValidateIf(d => d.action === 'revise')
  @Transform(trim) @IsString() @Length(3, 1500)
  feedback?: string;
}
