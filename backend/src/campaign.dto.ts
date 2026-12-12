import { Transform } from 'class-transformer';
import { ArrayMaxSize, ArrayNotEmpty, ArrayUnique, IsArray, IsDateString, IsIn, IsNumber, IsString, Length, Matches, Max, Min } from 'class-validator';

export const campaignStatuses = ['draft', 'active', 'paused', 'completed'] as const;
export type CampaignStatus = typeof campaignStatuses[number];

const objectives = ['Awareness', 'Conversii', 'Lansare produs', 'Retargeting'] as const;
const types = ['ai_ads', 'classic', 'hybrid'] as const;
const channels = ['instagram', 'tiktok', 'youtube', 'facebook'] as const;
const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;

export class CreateCampaignDto {
  @Transform(trim)
  @IsString()
  @Length(3, 150)
  name!: string;

  @Transform(trim)
  @IsString()
  @Length(1, 150)
  productName!: string;

  @IsIn(objectives)
  objective!: typeof objectives[number];

  @IsIn(types)
  type!: typeof types[number];

  @IsIn(['draft', 'active'])
  status!: 'draft' | 'active';

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(500)
  @Max(9999999999.99)
  budget!: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  startDate!: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  endDate!: string;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @ArrayMaxSize(channels.length)
  @IsIn(channels, { each: true })
  channels!: Array<typeof channels[number]>;

  @Transform(trim)
  @IsString()
  @Length(15, 5000)
  brief!: string;

  @Transform(trim)
  @IsString()
  @Length(0, 1000)
  targetAudience!: string;

  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @Length(1, 300, { each: true })
  @Matches(/\S/, { each: true })
  deliverables!: string[];
}

export class CampaignStatusDto {
  @IsIn(campaignStatuses)
  status!: CampaignStatus;
}
