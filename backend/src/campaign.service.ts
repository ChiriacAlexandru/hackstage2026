import { randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Database } from './database';
import { CampaignStatus, CreateCampaignDto } from './campaign.dto';

const fields = `id, name, product_name AS "productName", objective, type, status, budget,
  to_char(start_date, 'YYYY-MM-DD') AS "startDate", to_char(end_date, 'YYYY-MM-DD') AS "endDate",
  channels, brief, target_audience AS "targetAudience", deliverables,
  created_at AS "createdAt", updated_at AS "updatedAt"`;

type CampaignRow = Omit<CreateCampaignDto, 'budget' | 'status'> & {
  id: string;
  status: CampaignStatus;
  budget: string;
  createdAt: Date;
  updatedAt: Date;
};

const allowedSources: Record<CampaignStatus, CampaignStatus[]> = {
  draft: ['draft'],
  active: ['draft', 'active', 'paused'],
  paused: ['active', 'paused'],
  completed: ['active', 'paused', 'completed'],
};

function toCampaign(row: CampaignRow) {
  return { ...row, budget: Number(row.budget) };
}

@Injectable()
export class CampaignService {
  constructor(private readonly db: Database) {}

  async list(brandId: string) {
    const { rows } = await this.db.query<CampaignRow>(
      `SELECT ${fields} FROM campaigns WHERE brand_id = $1 ORDER BY created_at DESC, id DESC`,
      [brandId],
    );
    return rows.map(toCampaign);
  }

  async get(brandId: string, id: string) {
    const { rows: [row] } = await this.db.query<CampaignRow>(
      `SELECT ${fields} FROM campaigns WHERE brand_id = $1 AND id = $2`,
      [brandId, id],
    );
    if (!row) throw new NotFoundException('Campania nu a fost găsită.');
    return toCampaign(row);
  }

  async create(brandId: string, dto: CreateCampaignDto) {
    if (dto.startDate < '0001-01-01' || dto.endDate < dto.startDate) {
      throw new BadRequestException('Verifică perioada campaniei. Data de final trebuie să fie cel puțin egală cu data de început.');
    }
    const { rows: [row] } = await this.db.query<CampaignRow>(
      `INSERT INTO campaigns (id, brand_id, name, product_name, objective, type, status, budget,
        start_date, end_date, channels, brief, target_audience, deliverables)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING ${fields}`,
      [
        randomUUID(), brandId, dto.name, dto.productName, dto.objective, dto.type, dto.status,
        dto.budget, dto.startDate, dto.endDate, dto.channels, dto.brief, dto.targetAudience, dto.deliverables,
      ],
    );
    return toCampaign(row);
  }

  async changeStatus(brandId: string, id: string, status: CampaignStatus) {
    const { rows: [row] } = await this.db.query<CampaignRow>(
      `UPDATE campaigns
       SET status = $3, updated_at = CASE WHEN status <> $3 THEN now() ELSE updated_at END
       WHERE brand_id = $1 AND id = $2 AND status = ANY($4::text[])
       RETURNING ${fields}`,
      [brandId, id, status, allowedSources[status]],
    );
    if (row) return toCampaign(row);
    await this.get(brandId, id);
    throw new ConflictException('Campania nu poate trece în starea solicitată.');
  }
}
