import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';
export const uuid = z.string().uuid();
const text = (max = 500) => z.string().trim().max(max);
export const CampaignPlatformSchema = z.enum(['instagram', 'tiktok', 'youtube', 'facebook']);
export const ProductSchema = z
  .object({
    name: text(160).min(1),
    category: text(100).min(1),
    price: z.number().min(0).max(999999999),
    sku: text().default(''),
    url: text(2000)
      .refine((v) => !v || /^https?:\/\//i.test(v), 'URL must use http(s)')
      .default(''),
    imageUrl: text(2800000)
      .refine((v) => !v || /^https?:\/\//i.test(v) || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v), 'Imagine nevalidă')
      .default(''),
    description: text(6000).default(''),
    keyBenefits: z.array(text(500)).max(30).default([]),
    targetAudience: text(2000).default(''),
    active: z.boolean().default(true),
  })
  .strict();
export const CampaignFields = z
  .object({
    name: text(160).min(3),
    productId: uuid,
    objective: z.enum(['Awareness', 'Conversii', 'Lansare produs', 'Retargeting']),
    type: z.enum(['ai_ads', 'classic', 'hybrid']),
    status: z.enum(['draft', 'active', 'paused', 'completed']),
    budget: z.number().min(500).max(999999999),
    startDate: z.string().date(),
    endDate: z.string().date(),
    channels: z.array(CampaignPlatformSchema).min(1).max(4),
    brief: text(10000).min(15),
    targetAudience: text(3000),
    deliverables: z.array(text(500)).max(30),
    creators: z
      .array(
        z
          .object({
            id: uuid,
            role: z.enum(['Licență AI', 'Colaborare clasică']),
            fee: z.number().min(0).max(999999999),
          })
          .strict(),
      )
      .max(50)
      .default([]),
    language: text(20).min(2).default('ro'),
    durationSeconds: z.number().int().min(5).max(120).default(15),
    aspectRatio: z.enum(['9:16', '4:5', '1:1', '16:9']).default('9:16'),
    tone: text(500).default(''),
    visualStyle: text(500).default('Realistic UGC'),
    callToAction: text(500).default(''),
    requirements: text(3000).default(''),
    restrictions: text(3000).default(''),
  })
  .strict();
export const CampaignSchema = CampaignFields.extend({ autoGenerateScript: z.boolean().optional() }).refine(
  (v) => v.endDate >= v.startDate,
  'End date must follow start date',
).refine(
  (v) => new Set(v.creators.map((c) => c.id)).size === v.creators.length,
  'Duplicate creators',
);
export const RestrictionsSchema = z
  .object({
    categories: z.array(text()).max(50),
    brands: z.array(text()).max(50),
    keywords: z.array(text()).max(50),
    requireManualApproval: z.boolean(),
  })
  .strict();
export const BrandSettingsSchema = z
  .object({
    name: text(160).min(2),
    industry: text(100).min(1),
    website: text(2000),
    contactName: text(160),
    contactEmail: z.string().email(),
    description: text(6000),
    tone: text(500),
    targetAudience: text(2000),
    cui: text(100),
    regCom: text(100),
    address: text(1000),
    notifyApprovals: z.boolean(),
    notifyMessages: z.boolean(),
    notifyBudget: z.boolean(),
  })
  .strict();
export function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success)
    throw new BadRequestException({
      message: 'Date invalide.',
      fieldErrors: Object.fromEntries(
        result.error.issues.map((i) => [i.path.join('.'), i.message]),
      ),
    });
  return result.data;
}
