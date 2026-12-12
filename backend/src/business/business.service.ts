import sharp from 'sharp';
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Database } from '../database';
import { MistralSpeechProvider } from '../ai-studio/providers/mistral-speech.provider';
import {
  CampaignContextService,
  contextHash,
} from '../ai-studio/services/campaign-context.service';
import {
  BrandSettingsSchema,
  CampaignFields,
  CampaignSchema,
  ProductSchema,
  parse,
} from './schemas';

const activeAiRate = `(SELECT min((i.data->>'price')::numeric) FROM catalog_items i
  WHERE i.owner_id=u.id AND i.kind='services' AND i.data->>'active'='true'
    AND i.data->>'type'='ai_license' AND jsonb_typeof(i.data->'price')='number')`;

@Injectable()
export class BusinessService {
  constructor(
    private readonly db: Database,
    private readonly context: CampaignContextService,
    private readonly speech: MistralSpeechProvider,
  ) {}
  async settings(brandId: string) {
    const { rows } = await this.db.query(
      'SELECT b.*,u.email FROM brand_profiles b JOIN users u ON u.id=b.user_id WHERE b.user_id=$1',
      [brandId],
    );
    const b = rows[0];
    return {
      name: b.company_name,
      industry: b.industry,
      website: b.website || '',
      contactName: b.contact_name,
      contactEmail: b.settings.contactEmail || b.email,
      description: b.description,
      tone: b.tone,
      targetAudience: b.target_audience,
      cui: b.settings.cui || '',
      regCom: b.settings.regCom || '',
      address: b.settings.address || '',
      notifyApprovals: b.settings.notifyApprovals ?? true,
      notifyMessages: b.settings.notifyMessages ?? true,
      notifyBudget: b.settings.notifyBudget ?? true,
    };
  }
  async saveSettings(brandId: string, input: unknown) {
    const v = parse(BrandSettingsSchema, input);
    await this.db.query(
      'UPDATE brand_profiles SET company_name=$1,industry=$2,website=$3,contact_name=$4,description=$5,tone=$6,target_audience=$7,settings=$8 WHERE user_id=$9',
      [
        v.name,
        v.industry,
        v.website,
        v.contactName,
        v.description,
        v.tone,
        v.targetAudience,
        JSON.stringify({
          contactEmail: v.contactEmail,
          cui: v.cui,
          regCom: v.regCom,
          address: v.address,
          notifyApprovals: v.notifyApprovals,
          notifyMessages: v.notifyMessages,
          notifyBudget: v.notifyBudget,
        }),
        brandId,
      ],
    );
    return this.settings(brandId);
  }
  product(p: any) {
    return {
      id: p.id,
      name: p.name,
      category: p.category,
      price: Number(p.price),
      sku: p.sku,
      url: p.url,
      imageUrl: p.image_url,
      description: p.description,
      keyBenefits: p.key_benefits,
      targetAudience: p.target_audience,
      active: p.active,
    };
  }
  async products(brandId: string) {
    return (
      await this.db.query('SELECT * FROM products WHERE brand_id=$1 ORDER BY created_at DESC', [
        brandId,
      ])
    ).rows.map((p) => this.product(p));
  }
  async saveProduct(brandId: string, input: unknown, id?: string) {
    const p = parse(ProductSchema, input);
    if (p.imageUrl.startsWith('data:')) {
      try {
        const input = Buffer.from(p.imageUrl.split(',')[1], 'base64');
        const image = sharp(input, { limitInputPixels: 25000000 });
        const { format } = await image.metadata();
        if (!format || !['jpeg', 'png', 'webp'].includes(format)) throw new Error();
        p.imageUrl = 'data:image/webp;base64,' + (await image.rotate().resize(1000, 1000, {
          fit: 'inside', withoutEnlargement: true,
        }).webp({ quality: 82 }).toBuffer()).toString('base64');
      } catch {
        throw new BadRequestException('Alege o imagine JPG, PNG sau WebP validă.');
      }
    }
    let res;
    const values = [
      p.name,
      p.category,
      p.price,
      p.sku,
      p.url,
      p.imageUrl,
      p.description,
      JSON.stringify(p.keyBenefits),
      p.targetAudience,
      p.active,
      brandId,
      id || randomUUID(),
    ];
    if (id)
      res = await this.db.query(
        'UPDATE products SET name=$1,category=$2,price=$3,sku=$4,url=$5,image_url=$6,description=$7,key_benefits=$8,target_audience=$9,active=$10,updated_at=now() WHERE brand_id=$11 AND id=$12 RETURNING *',
        values,
      );
    else
      res = await this.db.query(
        'INSERT INTO products(name,category,price,sku,url,image_url,description,key_benefits,target_audience,active,brand_id,id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *',
        values,
      );
    if (!res.rows[0]) throw new NotFoundException();
    return this.product(res.rows[0]);
  }
  async deleteProduct(brandId: string, id: string) {
    try {
      const r = await this.db.query('DELETE FROM products WHERE brand_id=$1 AND id=$2', [
        brandId,
        id,
      ]);
      if (!r.rowCount) throw new NotFoundException();
      return { ok: true };
    } catch (e: any) {
      if (e.code === '23503')
        throw new ConflictException(
          'Produsul este asociat unei campanii. Îl poți dezactiva din editare.',
        );
      throw e;
    }
  }
  async creators(brandId: string, productId?: string, campaignId?: string, platform?: string) {
    let subject: { category: string; channels: string[]; company_name: string; brief: string } | undefined;
    if (productId || campaignId) {
      const { rows } = await this.db.query(
        `SELECT p.category,b.company_name,coalesce(c.channels,'[]'::jsonb) AS channels,
          coalesce(c.brief,p.description) AS brief
         FROM products p JOIN brand_profiles b ON b.user_id=p.brand_id
         LEFT JOIN campaigns c ON c.product_id=p.id AND c.brand_id=p.brand_id AND c.id=$3
         WHERE p.brand_id=$1 AND ($2::uuid IS NULL OR p.id=$2) AND ($3::uuid IS NULL OR c.id=$3)`,
        [brandId, productId ?? null, campaignId ?? null],
      );
      subject = rows[0];
      if (!subject) throw new NotFoundException('Campania sau produsul nu a fost găsit.');
    }
    return (
      await this.db.query(
        `SELECT u.id,u.display_name,u.avatar_webp IS NOT NULL AS has_portrait,
          cp.published OR co.id IS NOT NULL AS profile_visible,
          CASE WHEN cp.published OR co.id IS NOT NULL THEN u.avatar_webp END AS avatar_webp,
          u.location,u.bio,u.profile_details->'categories' AS categories,
          u.profile_details->>'messagePriceCredits' AS message_rate,
          cp.username,cp.category,cp.main_platform,cp.restrictions,${activeAiRate} AS ai_rate,
          EXISTS(SELECT 1 FROM creator_favorites f WHERE f.brand_id=$1 AND f.creator_id=u.id) AS favorite
         FROM users u JOIN creator_profiles cp ON cp.user_id=u.id
         LEFT JOIN collaborations co ON co.influencer_id=u.id AND co.campaign_id=$2
         WHERE u.email_verified_at IS NOT NULL ORDER BY lower(u.display_name),u.id`,
        [brandId, campaignId ?? null],
      )
    ).rows.map((c) => {
      const categories: string[] = c.profile_visible && Array.isArray(c.categories)
        ? c.categories.filter((category: unknown): category is string => typeof category === 'string')
        : [c.category];
      const matchReasons: string[] = [];
      if (subject && categories.some((category) => category.toLowerCase() === subject.category.toLowerCase()))
        matchReasons.push('Categorie potrivită produsului');
      if (platform === c.main_platform || subject?.channels.includes(c.main_platform))
        matchReasons.push('Platformă comună');
      const aiLicensingRate = c.ai_rate === null ? null : Number(c.ai_rate);
      const blocked = subject && this.blocked(c.restrictions, subject.company_name, subject.category, subject.brief);
      return {
        id: c.id,
        name: c.display_name,
        handle: '@' + c.username,
        avatar: c.avatar_webp ? 'data:image/webp;base64,' + c.avatar_webp.toString('base64') : null,
        categories,
        platforms: [c.main_platform],
        location: c.profile_visible ? c.location : '',
        followers: 0,
        engagementRate: 0,
        startingRate: aiLicensingRate ?? 0,
        aiLicensingRate,
        messageCostCredits: c.profile_visible ? Number(c.message_rate) || 0 : 0,
        aiLicensingAvailable: !blocked && c.has_portrait && this.speech.hasVoice(c.id),
        usesImage: false,
        usesVoice: false,
        verified: false,
        favorite: c.favorite,
        bio: c.profile_visible ? c.bio : '',
        matchConfidence: matchReasons.length > 1 ? 'high' : matchReasons.length ? 'medium' : 'insufficient',
        matchReasons,
        audienceSummary: 'Date indisponibile',
        toneSummary: '',
        blockedCategories: [],
      };
    });
  }
  async campaigns(brandId: string, id?: string) {
    const { rows } = await this.db.query(
      `SELECT c.*,p.name product_name FROM campaigns c JOIN products p ON p.id=c.product_id WHERE c.brand_id=$1 ${id ? 'AND c.id=$2' : ''} ORDER BY c.created_at DESC`,
      id ? [brandId, id] : [brandId],
    );
    const result = [];
    for (const c of rows) {
      const collaborations = (
        await this.db.query(
          `SELECT co.*,u.display_name,cp.username,l.status AS license_status,l.scope_hash,l.revoked_at,
           (l.image_consent AND l.voice_consent AND l.terms_consent) AS consent_complete
           FROM collaborations co JOIN users u ON u.id=co.influencer_id
           JOIN creator_profiles cp ON cp.user_id=u.id LEFT JOIN ai_licenses l ON l.collaboration_id=co.id
           WHERE co.campaign_id=$1`,
          [c.id],
        )
      ).rows;
      const scopeHash = collaborations.some((r) => r.license_status === 'active')
        ? (await this.context.build(brandId, c.id, c.product_id)).scopeHash
        : null;
      const expired = c.end_date.toISOString().slice(0, 10) < new Date().toISOString().slice(0, 10);
      const creators = collaborations.map((r) => ({
        id: r.influencer_id,
        collaborationId: r.id,
        name: r.display_name,
        handle: '@' + r.username,
        role: r.type === 'ai_ad' ? 'Licență AI' : 'Colaborare clasică',
        status: r.decision === 'accepted' ? 'confirmed' : 'pending',
        decision: r.decision,
        consentStatus: this.creatorConsentStatus(r, expired, scopeHash),
        fee: Number(r.fee),
      }));
      result.push({
        id: c.id,
        name: c.name,
        productId: c.product_id,
        productName: c.product_name,
        objective: c.objective,
        type: c.type,
        status: c.status,
        budget: Number(c.budget),
        spent: 0,
        startDate: c.start_date.toISOString().slice(0, 10),
        endDate: c.end_date.toISOString().slice(0, 10),
        channels: c.channels,
        brief: c.brief,
        targetAudience: c.target_audience,
        deliverables: c.deliverables,
        creators,
        metrics: { impressions: 0, clicks: 0, ctr: 0, conversions: 0 },
        language: c.language,
        durationSeconds: c.duration_seconds,
        aspectRatio: c.aspect_ratio,
        tone: c.tone,
        visualStyle: c.visual_style,
        callToAction: c.call_to_action,
        requirements: c.requirements,
        restrictions: c.restrictions,
        autoGenerateScript: c.auto_generate_script,
      });
    }
    if (id && !result.length) throw new NotFoundException();
    return id ? result[0] : result;
  }
  private creatorConsentStatus(collaboration: any, expired: boolean, scopeHash: string | null) {
    if (collaboration.type !== 'ai_ad') return 'not_requested';
    if (collaboration.decision === 'declined') return 'declined';
    if (collaboration.status === 'cancelled') return 'cancelled';
    if (expired || collaboration.license_status === 'expired') return 'expired';
    if (collaboration.decision !== 'accepted') return 'awaiting_acceptance';
    if (collaboration.revoked_at || collaboration.license_status === 'revoked') return 'revoked';
    if (collaboration.license_status === 'active' && collaboration.consent_complete && collaboration.scope_hash === scopeHash)
      return 'active';
    return 'awaiting_consent';
  }
  async createCampaign(brandId: string, input: unknown, idempotencyKey: string) {
    const v = parse(CampaignSchema, input);
    const c = await this.db.connect();
    const id = randomUUID();
    try {
      await c.query('BEGIN');
      await c.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [
        brandId + idempotencyKey,
      ]);
      // The client-generated key is persisted so a double click/retry cannot create a second campaign.
      const prev = await c.query(
        'SELECT id,creation_fingerprint FROM campaigns WHERE brand_id=$1 AND creation_key=$2',
        [brandId, idempotencyKey],
      );
      if (prev.rows[0]) {
        if (prev.rows[0].creation_fingerprint !== contextHash(v))
          throw new ConflictException('Cheia de idempotency a fost folosită cu alte date.');
        await c.query('COMMIT');
        return { id: prev.rows[0].id, created: false };
      }
      const product = await c.query('SELECT 1 FROM products WHERE id=$1 AND brand_id=$2', [
        v.productId,
        brandId,
      ]);
      if (!product.rowCount) throw new NotFoundException('Produsul nu a fost găsit.');
      await c.query(
        `INSERT INTO campaigns(id,brand_id,product_id,name,objective,type,status,budget,start_date,end_date,channels,brief,target_audience,deliverables,language,duration_seconds,aspect_ratio,tone,visual_style,call_to_action,requirements,restrictions,creation_key,auto_generate_script)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)`,
        [
          id,
          brandId,
          v.productId,
          v.name,
          v.objective,
          v.type,
          v.status,
          v.budget,
          v.startDate,
          v.endDate,
          JSON.stringify(v.channels),
          v.brief,
          v.targetAudience,
          JSON.stringify(v.deliverables),
          v.language,
          v.durationSeconds,
          v.aspectRatio,
          v.tone,
          v.visualStyle,
          v.callToAction,
          v.requirements,
          v.restrictions,
          idempotencyKey,
          v.autoGenerateScript ?? true,
        ],
      );
      await c.query('UPDATE campaigns SET creation_fingerprint=$1 WHERE id=$2', [
        contextHash(v),
        id,
      ]);
      for (const cr of v.creators) {
        const user = await c.query('SELECT 1 FROM creator_profiles WHERE user_id=$1', [cr.id]);
        if (!user.rowCount) throw new BadRequestException('Creator inexistent.');
        await c.query(
          'INSERT INTO collaborations(id,campaign_id,influencer_id,type,fee) VALUES($1,$2,$3,$4,$5)',
          [
            randomUUID(),
            id,
            cr.id,
            v.type === 'classic'
              ? 'classic'
              : v.type === 'ai_ads'
                ? 'ai_ad'
                : cr.role === 'Licență AI'
                  ? 'ai_ad'
                  : 'classic',
            cr.fee,
          ],
        );
      }
      await c.query('COMMIT');
      return { id, created: true };
    } catch (e) {
      await c.query('ROLLBACK');
      throw e;
    } finally {
      c.release();
    }
  }
  async inviteAiCreator(brandId: string, campaignId: string, influencerId: string) {
    const tx = await this.db.connect();
    try {
      await tx.query('BEGIN');
      const { rows: [campaign] } = await tx.query(
        `SELECT c.status,c.type,c.brief,c.end_date >= current_date AS within_term,
          p.category,b.company_name FROM campaigns c JOIN products p ON p.id=c.product_id
         JOIN brand_profiles b ON b.user_id=c.brand_id
         WHERE c.id=$1 AND c.brand_id=$2 FOR UPDATE OF c`,
        [campaignId, brandId],
      );
      if (!campaign) throw new NotFoundException('Campania nu există.');
      if (campaign.type === 'classic' || !campaign.within_term || !['draft', 'active'].includes(campaign.status))
        throw new ConflictException('Alege o campanie AI activă sau o ciornă pentru care nu a trecut termenul.');

      const { rows: [existing] } = await tx.query(
        'SELECT id,type,status,decision FROM collaborations WHERE campaign_id=$1 AND influencer_id=$2',
        [campaignId, influencerId],
      );
      if (existing && existing.type !== 'ai_ad')
        throw new ConflictException('Creatorul are deja o colaborare clasică în această campanie.');
      let collaborationId = existing?.id;
      if (!collaborationId) {
        const { rows: [creator] } = await tx.query(
          `SELECT u.avatar_webp IS NOT NULL AS has_portrait,cp.restrictions,${activeAiRate} AS ai_rate,
            coalesce((SELECT sum(fee) FROM collaborations WHERE campaign_id=$2 AND status NOT IN ('cancelled','declined')),0) AS reserved,
            (SELECT budget FROM campaigns WHERE id=$2) AS budget
           FROM users u JOIN creator_profiles cp ON cp.user_id=u.id
           WHERE u.id=$1 AND u.email_verified_at IS NOT NULL`,
          [influencerId, campaignId],
        );
        if (!creator?.has_portrait || !this.speech.hasVoice(influencerId))
          throw new ConflictException('Creatorul nu este disponibil pentru reclame AI.');
        if (this.blocked(creator.restrictions, campaign.company_name, campaign.category, campaign.brief))
          throw new ConflictException('Campania nu se încadrează în preferințele creatorului.');
        const fee = Number(creator.ai_rate ?? 0);
        if (Math.round(fee * 100) + Math.round(Number(creator.reserved) * 100) > Math.round(Number(creator.budget) * 100))
          throw new ConflictException('Tariful depășește bugetul rămas al campaniei.');
        collaborationId = randomUUID();
        await tx.query(
          `INSERT INTO collaborations(id,campaign_id,influencer_id,type,service,fee)
           VALUES($1,$2,$3,'ai_ad','Licență AI',$4)`,
          [collaborationId, campaignId, influencerId, fee],
        );
      }
      if (campaign.status === 'draft' && existing?.status !== 'cancelled' && existing?.decision !== 'declined')
        await tx.query("UPDATE campaigns SET status='active',updated_at=now() WHERE id=$1", [campaignId]);
      await tx.query('COMMIT');
      return { collaborationId };
    } catch (error) {
      await tx.query('ROLLBACK');
      throw error;
    } finally {
      tx.release();
    }
  }
  async updateCampaign(brandId: string, id: string, input: unknown) {
    const v = parse(CampaignFields.partial().omit({ creators: true, productId: true }), input);
    const tx = await this.db.connect();
    try {
    await tx.query('BEGIN');
    const current = (
      await tx.query('SELECT start_date,end_date,status FROM campaigns WHERE id=$1 AND brand_id=$2 FOR UPDATE', [
        id,
        brandId,
      ])
    ).rows[0];
    if (!current) throw new NotFoundException();
    const transitions: Record<string, string[]> = {draft:['draft'],active:['draft','active','paused'],paused:['active','paused'],completed:['active','paused','completed']};
    if (v.status && !transitions[v.status].includes(current.status)) throw new ConflictException('Tranzitie de stare nepermisa.');
    if (v.status === 'completed') {
      const open = await tx.query("SELECT 1 FROM collaborations WHERE campaign_id=$1 AND status NOT IN ('completed','cancelled','declined') LIMIT 1", [id]);
      if (open.rowCount) throw new ConflictException('Inchide colaborarile deschise inainte de finalizarea campaniei.');
    }
    if (v.budget !== undefined) {
      const reserved = await tx.query("SELECT coalesce(sum(fee),0)::float8 AS total FROM collaborations WHERE campaign_id=$1 AND status NOT IN ('cancelled','declined')", [id]);
      if (v.budget < reserved.rows[0].total) throw new ConflictException('Bugetul nu poate fi mai mic decat onorariile deja rezervate.');
    }
    const start = v.startDate || current.start_date.toISOString().slice(0, 10);
    const end = v.endDate || current.end_date.toISOString().slice(0, 10);
    if (end < start) throw new BadRequestException('Data de final trebuie să urmeze începutului.');
    const columns: Record<string, string> = {
      name: 'name',
      objective: 'objective',
      type: 'type',
      status: 'status',
      budget: 'budget',
      startDate: 'start_date',
      endDate: 'end_date',
      channels: 'channels',
      brief: 'brief',
      targetAudience: 'target_audience',
      deliverables: 'deliverables',
      language: 'language',
      durationSeconds: 'duration_seconds',
      aspectRatio: 'aspect_ratio',
      tone: 'tone',
      visualStyle: 'visual_style',
      callToAction: 'call_to_action',
      requirements: 'requirements',
      restrictions: 'restrictions',
    };
    const entries = Object.entries(v);
    if (!entries.length) throw new BadRequestException('Nicio modificare.');
    const values = entries.map(([k, v]) =>
      ['channels', 'deliverables'].includes(k) ? JSON.stringify(v) : v,
    );
    const r = await tx
      .query(
        `UPDATE campaigns SET ${entries.map(([k], i) => `${columns[k]}=$${i + 1}`).join(',')},updated_at=now() WHERE id=$${values.length + 1} AND brand_id=$${values.length + 2} RETURNING id`,
        [...values, id, brandId],
      )
      .catch((e: any) => {
        if (e.code === '23514')
          throw new BadRequestException('Datele campaniei sunt inconsistente. Reîncarcă pagina.');
        throw e;
      });
    if (!r.rowCount) throw new NotFoundException();
    await tx.query('COMMIT');
    } catch (error) { await tx.query('ROLLBACK'); throw error; } finally {tx.release();}
    return this.campaigns(brandId, id);
  }
  async creatorRequests(userId: string) {
    return (
      await this.db.query(
        `SELECT co.*,b.company_name,p.name product_name,p.category,c.deliverables,c.end_date,c.brief,cp.restrictions FROM collaborations co JOIN campaigns c ON c.id=co.campaign_id JOIN products p ON p.id=c.product_id JOIN brand_profiles b ON b.user_id=c.brand_id JOIN creator_profiles cp ON cp.user_id=co.influencer_id WHERE co.influencer_id=$1 ORDER BY co.created_at DESC`,
        [userId],
      )
    ).rows.map((r) => ({
      id: r.id,
      brand: r.company_name,
      product: r.product_name,
      category: r.category,
      type: r.type,
      budget: Number(r.fee),
      deliverables: r.deliverables.join(', '),
      deadline: r.end_date.toISOString(),
      message: r.brief,
      receivedAt: r.created_at,
      status: r.decision,
      violatesRestriction: this.blocked(r.restrictions, r.company_name, r.category, r.brief),
    }));
  }
  blocked(restrictions: any, brand: string, category: string, text: string) {
    return (
      [
        ...restrictions.categories.filter(
          (s: string) => s.toLowerCase() === category.toLowerCase(),
        ),
        ...restrictions.brands.filter((s: string) => s.toLowerCase() === brand.toLowerCase()),
        ...restrictions.keywords.filter((s: string) =>
          text.toLowerCase().includes(s.toLowerCase()),
        ),
      ].join(', ') || undefined
    );
  }
  async respond(userId: string, id: string, decision: 'accepted' | 'declined', note: string) {
    const req = (await this.creatorRequests(userId)).find((r) => r.id === id);
    if (!req) throw new NotFoundException();
    if (req.violatesRestriction && decision === 'accepted')
      throw new ForbiddenException('Cererea încalcă restricțiile tale.');
    const c = await this.db.connect();
    try {
      await c.query('BEGIN');
      const r = await c.query(
        `UPDATE collaborations co SET decision=$1,status=$2,note=$3,accepted_at=CASE WHEN $1='accepted' THEN now() END,updated_at=now() FROM campaigns ca WHERE co.id=$4 AND co.influencer_id=$5 AND co.decision='new' AND co.status='invited' AND ca.id=co.campaign_id AND ca.status='active' AND ca.end_date>=current_date RETURNING co.*`,
        [decision, decision === 'accepted' ? 'in_progress' : 'cancelled', note, id, userId],
      );
      if (!r.rowCount) throw new ConflictException('Cererea nu mai este disponibilă.');
      if (decision === 'accepted' && r.rows[0].type === 'ai_ad')
        await c.query(
          'INSERT INTO ai_licenses(id,collaboration_id) VALUES($1,$2) ON CONFLICT DO NOTHING',
          [randomUUID(), id],
        );
      await c.query('COMMIT');
      return { ok: true };
    } catch (e) {
      await c.query('ROLLBACK');
      throw e;
    } finally {
      c.release();
    }
  }
  async licenses(userId: string) {
    const rows = (
      await this.db.query(
        `SELECT l.*,b.company_name,p.name product_name,c.id campaign_id,c.product_id,c.brand_id,c.channels,c.start_date,c.end_date,co.fee FROM ai_licenses l JOIN collaborations co ON co.id=l.collaboration_id JOIN campaigns c ON c.id=co.campaign_id JOIN products p ON p.id=c.product_id JOIN brand_profiles b ON b.user_id=c.brand_id WHERE co.influencer_id=$1`,
        [userId],
      )
    ).rows;
    const result = [];
    for (const r of rows) {
      let status = r.status;
      if (status === 'active') {
        const ctx = await this.context.build(r.brand_id, r.campaign_id, r.product_id);
        if (r.end_date < new Date(new Date().toDateString())) status = 'expired';
        else if (r.scope_hash !== ctx.scopeHash) status = 'pending_consent';
      }
      result.push({
        id: r.id,
        brand: r.company_name,
        product: r.product_name,
        assets: ['image', 'voice'],
        channels: r.channels,
        territory: ['România'],
        startDate: r.start_date.toISOString(),
        endDate: r.end_date.toISOString(),
        fee: Number(r.fee),
        status,
        adsGenerated: 0,
      });
    }
    return result;
  }
  async consent(
    userId: string,
    id: string,
    consent: { image: boolean; voice: boolean; terms: boolean },
  ) {
    const { rows } = await this.db.query(
      `SELECT l.*,co.campaign_id,co.influencer_id,c.brand_id,c.product_id,co.decision,co.status collaboration_status,c.end_date FROM ai_licenses l JOIN collaborations co ON co.id=l.collaboration_id JOIN campaigns c ON c.id=co.campaign_id WHERE l.id=$1 AND co.influencer_id=$2`,
      [id, userId],
    );
    const r = rows[0];
    if (!r) throw new NotFoundException();
    if (!consent.image || !consent.voice || !consent.terms)
      throw new BadRequestException(
        'Consimțământul pentru imagine, voce și termeni este obligatoriu.',
      );
    if (
      r.decision !== 'accepted' ||
      r.collaboration_status === 'cancelled' ||
      r.end_date < new Date(new Date().toDateString())
    )
      throw new ConflictException('Colaborarea nu mai este validă.');
    const ctx = await this.context.build(r.brand_id, r.campaign_id, r.product_id);
    await this.db.query(
      "UPDATE ai_licenses SET status='active',image_consent=true,voice_consent=true,terms_consent=true,consented_at=now(),revoked_at=null,scope_hash=$1,scope_snapshot=$2 WHERE id=$3",
      [ctx.scopeHash, JSON.stringify(ctx.scope), id],
    );
    return { ok: true };
  }
  async revoke(userId: string, id: string) {
    const r = await this.db.query(
      "UPDATE ai_licenses l SET status='revoked',revoked_at=now() FROM collaborations co WHERE co.id=l.collaboration_id AND co.influencer_id=$1 AND l.id=$2",
      [userId, id],
    );
    if (!r.rowCount) throw new NotFoundException();
    return { ok: true };
  }
}
