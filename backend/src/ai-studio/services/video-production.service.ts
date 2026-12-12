import {
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Database } from '../../database';
import { AdVideoProvider } from '../providers/ad-video.provider';
import { MistralSpeechProvider } from '../providers/mistral-speech.provider';
import { PromptManagementService } from './prompt-management.service';
import { VideoEligibilityService } from './video-eligibility.service';

type VideoJob = {
  id: string;
  script_id: string;
  collaboration_id: string;
  script_version: number;
  brand_id: string;
  fal_request_id: string | null;
};

const publicFields = 'id, status, error_message AS "errorMessage"';

@Injectable()
export class VideoProductionService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(VideoProductionService.name);
  private timer?: ReturnType<typeof setInterval>;
  private busy = false;

  constructor(
    private readonly db: Database,
    private readonly eligibility: VideoEligibilityService,
    private readonly prompts: PromptManagementService,
    private readonly video: AdVideoProvider,
    private readonly speech: MistralSpeechProvider,
  ) {}

  onModuleInit() {
    this.timer = setInterval(() => {
      if (this.video.hasFalKey()) void this.tick();
    }, 3000);
    this.timer.unref();
  }

  onModuleDestroy() {
    clearInterval(this.timer);
  }

  async enqueue(brandId: string, scriptId: string, collaborationId: string, version: number) {
    const creatorId = await this.authorize(brandId, scriptId, collaborationId, version);
    this.video.requireConfiguration();
    this.speech.requireVoice(creatorId);
    if (
      !(
        await this.db.query('SELECT 1 FROM users WHERE id=$1 AND avatar_webp IS NOT NULL', [
          creatorId,
        ])
      ).rowCount
    )
      throw new ConflictException('Creatorul trebuie să adauge o fotografie de profil.');

    const values = [scriptId, collaborationId, version];
    const { rows } = await this.db.query(
      `INSERT INTO ai_video_jobs(id,script_id,collaboration_id,script_version,status)
       VALUES ($4,$1,$2,$3,'PENDING')
       ON CONFLICT (script_id,collaboration_id,script_version)
       DO UPDATE SET status='PENDING', error_message=NULL, fal_request_id=NULL, render_deadline=NULL,
         lease_until=NULL, next_check_at=now()
       WHERE ai_video_jobs.status='FAILED'
       RETURNING ${publicFields}`,
      [...values, randomUUID()],
    );
    return rows[0] ?? (await this.status(brandId, scriptId, collaborationId, version));
  }

  async status(brandId: string, scriptId: string, collaborationId: string, version: number) {
    await this.prompts.owned(brandId, scriptId);
    const { rows } = await this.db.query(
      `SELECT ${publicFields} FROM ai_video_jobs
       WHERE script_id=$1 AND collaboration_id=$2 AND script_version=$3`,
      [scriptId, collaborationId, version],
    );
    return rows[0] ?? null;
  }

  async list(brandId: string) {
    const { rows } = await this.db.query(
      `SELECT j.id,j.status,j.error_message AS "errorMessage",
        c.name AS campaign,u.display_name AS creator
       FROM ai_video_jobs j
       JOIN ai_advertisement_scripts s ON s.id=j.script_id AND s.current_version=j.script_version
       JOIN campaigns c ON c.id=s.campaign_id
       JOIN collaborations co ON co.id=j.collaboration_id
       JOIN users u ON u.id=co.influencer_id
       WHERE s.brand_id=$1
       ORDER BY j.next_check_at DESC`,
      [brandId],
    );
    return rows;
  }

  async file(brandId: string, id: string): Promise<Buffer> {
    const {
      rows: [job],
    } = await this.db.query<VideoJob>(
      `SELECT j.id,j.script_id,j.collaboration_id,j.script_version FROM ai_video_jobs j
       JOIN ai_advertisement_scripts s ON s.id=j.script_id
       WHERE j.id=$1 AND s.brand_id=$2 AND j.status='READY'`,
      [id, brandId],
    );
    if (!job) throw new NotFoundException();
    await this.authorize(brandId, job.script_id, job.collaboration_id, job.script_version);
    const {
      rows: [file],
    } = await this.db.query<{ video_mp4: Buffer }>(
      'SELECT video_mp4 FROM ai_video_jobs WHERE id=$1',
      [id],
    );
    if (!file?.video_mp4) throw new NotFoundException();
    return file.video_mp4;
  }

  private async authorize(
    brandId: string,
    scriptId: string,
    collaborationId: string,
    version: number,
  ) {
    const result = await this.eligibility.check(brandId, scriptId, collaborationId, version);
    if (!result.allowed || !result.influencerId) throw new ForbiddenException(result);
    return result.influencerId;
  }

  private async tick() {
    if (this.busy) return;
    this.busy = true;
    try {
      await this.db.query(
        `UPDATE ai_video_jobs SET status='FAILED',lease_until=NULL,error_message='Generarea a fost întreruptă.'
         WHERE (status='PREPARING' AND lease_until < now())
            OR (status='RENDERING' AND render_deadline < now() AND (lease_until IS NULL OR lease_until < now()))`,
      );
      const {
        rows: [job],
      } = await this.db.query<VideoJob>(
        `WITH next AS (
           SELECT id FROM ai_video_jobs
           WHERE status IN ('PENDING','RENDERING') AND next_check_at<=now()
             AND (lease_until IS NULL OR lease_until<now())
           ORDER BY next_check_at FOR UPDATE SKIP LOCKED LIMIT 1
         )
         UPDATE ai_video_jobs j
         SET status=CASE WHEN j.status='PENDING' THEN 'PREPARING' ELSE j.status END,
             lease_until=now()+interval '8 minutes'
         FROM next, ai_advertisement_scripts s
         WHERE j.id=next.id AND s.id=j.script_id
         RETURNING j.id,j.script_id,j.collaboration_id,j.script_version,j.fal_request_id,s.brand_id`,
      );
      if (job) await this.process(job);
    } catch {
      this.logger.error('Coada de generare video nu a putut fi procesată.');
    } finally {
      this.busy = false;
    }
  }

  private async process(job: VideoJob) {
    const {
      id,
      brand_id: brand,
      script_id: script,
      collaboration_id: collaboration,
      script_version: version,
    } = job;
    const check = () => this.authorize(brand, script, collaboration, version);
    try {
      const creator = await check();
      if (job.fal_request_id) {
        const mp4 = await this.video.result(job.fal_request_id);
        if (mp4) await check();
        await this.db.query(
          `UPDATE ai_video_jobs SET status=$2,video_mp4=$3,lease_until=NULL,
           next_check_at=now()+interval '8 seconds' WHERE id=$1`,
          [id, mp4 ? 'READY' : 'RENDERING', mp4],
        );
        return;
      }

      const row = await this.prompts.owned(brand, script);
      if (row.current_version !== version) throw new ConflictException('Scenariul s-a modificat.');
      const {
        rows: [user],
      } = await this.db.query<{ avatar_webp: Buffer | null }>(
        'SELECT avatar_webp FROM users WHERE id=$1',
        [creator],
      );
      if (!user?.avatar_webp)
        throw new ConflictException('Creatorul trebuie să adauge o fotografie de profil.');
      const { audioBase64 } = await this.speech.synthesize(
        creator,
        row.current_content.audioScript,
      );
      await check();
      const image = await this.video.editImage(user.avatar_webp, row.current_content);
      await check();
      const requestId = await this.video.submit(image, audioBase64, row.current_content);
      await this.db.query(
        `UPDATE ai_video_jobs SET status='RENDERING',fal_request_id=$2,lease_until=NULL,
         next_check_at=now()+interval '8 seconds',render_deadline=now()+interval '1 hour' WHERE id=$1`,
        [id, requestId],
      );
    } catch (error) {
      const body = error instanceof HttpException ? error.getResponse() : null;
      const message =
        body && typeof body === 'object' && 'message' in body && typeof body.message === 'string'
          ? body.message
          : 'Generarea video a eșuat.';
      await this.db.query(
        "UPDATE ai_video_jobs SET status='FAILED',error_message=$2,lease_until=NULL WHERE id=$1",
        [id, message],
      );
    }
  }
}
