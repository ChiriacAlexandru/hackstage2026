import { z } from 'zod';
// Scene data is the editable source of truth; whole-ad scripts/prompts are derived below.
const short = z.string().trim().min(1).max(1000);
const prompt = z.string().trim().min(1).max(6000);
export const SceneSchema = z
  .object({
    sceneNumber: z.number().int().min(1).max(24),
    startSecond: z.number().min(0).max(120),
    endSecond: z.number().min(0).max(120),
    durationSeconds: z.number().min(0.1).max(120),
    description: short,
    dialogue: z.string().trim().max(4000),
    audioScript: z.string().trim().max(4000),
    imagePrompt: prompt,
    videoPrompt: prompt,
    negativePrompt: z.string().max(2000),
    facialExpression: short,
    bodyLanguage: short,
    cameraMovement: short,
    productPlacement: short,
    voiceDirection: short,
    onScreenText: z.string().max(500),
    transition: short,
  })
  .strict();
export const AdvertisementScriptSchema = z
  .object({
    title: short,
    creativeConcept: prompt,
    summary: short,
    language: z.string().min(2).max(20),
    targetAudience: short,
    platform: short,
    aspectRatio: z.enum(['9:16', '4:5', '1:1', '16:9']),
    durationSeconds: z.number().int().min(5).max(120),
    tone: short,
    visualStyle: short,
    hook: short,
    script: prompt,
    audioScript: prompt,
    voiceDirection: z
      .object({
        emotion: short,
        pace: short,
        energy: short,
        intonation: short,
        instructions: prompt,
      })
      .strict(),
    imagePrompt: prompt,
    videoPrompt: prompt,
    negativePrompt: z.string().max(2000),
    callToAction: short,
    scenes: z.array(SceneSchema).min(1).max(24),
    productionNotes: z.array(short).max(30),
    assumptions: z.array(short).max(30),
    warnings: z.array(short).max(30),
  })
  .strict();
export type AdvertisementScript = z.infer<typeof AdvertisementScriptSchema>;
export function canonicalize(
  input: unknown,
  duration: number,
  language: string,
  aspectRatio: string,
  channels?: string[],
): AdvertisementScript {
  const v = AdvertisementScriptSchema.parse(input);
  if (v.durationSeconds !== duration || v.language !== language || v.aspectRatio !== aspectRatio)
    throw new Error('CAMPAIGN_CONSTRAINT_MISMATCH');
  if (channels) {
    const mentioned = ['instagram', 'tiktok', 'youtube', 'facebook'].filter((p) =>
      v.platform.toLowerCase().includes(p),
    );
    if (!mentioned.length || mentioned.some((p) => !channels.includes(p)))
      throw new Error('CHANNEL_SCOPE_MISMATCH');
  }
  let cursor = 0;
  for (const [i, s] of v.scenes.entries()) {
    if (
      s.sceneNumber !== i + 1 ||
      Math.abs(s.startSecond - cursor) > 0.05 ||
      s.endSecond <= s.startSecond ||
      Math.abs(s.endSecond - s.startSecond - s.durationSeconds) > 0.05
    )
      throw new Error('INVALID_SCENE_TIMELINE');
    cursor = s.endSecond;
  }
  if (Math.abs(cursor - duration) > 0.05) throw new Error('INVALID_SCENE_DURATION');
  v.script = v.scenes
    .map((s) => s.dialogue)
    .filter(Boolean)
    .join('\n\n');
  v.audioScript = v.scenes
    .map((s) => s.audioScript)
    .filter(Boolean)
    .join('\n\n');
  v.imagePrompt = v.scenes
    .map((s) =>
      v.scenes.length === 1 ? s.imagePrompt : `Scene ${s.sceneNumber}: ${s.imagePrompt}`,
    )
    .join('\n\n');
  v.videoPrompt = v.scenes
    .map((s) =>
      v.scenes.length === 1 ? s.videoPrompt : `Scene ${s.sceneNumber}: ${s.videoPrompt}`,
    )
    .join('\n\n');
  v.negativePrompt = [...new Set(v.scenes.map((s) => s.negativePrompt).filter(Boolean))].join('; ');
  if (!v.script.trim() || !v.audioScript.trim()) throw new Error('EMPTY_SCRIPT');
  if (/\[[^\]]+\]|<[^>]+>/.test(v.audioScript)) throw new Error('UNSUPPORTED_TTS_TAGS');
  // Conservative speech budget: maximum 3 words/second, allowing pauses and a CTA.
  if (v.script.split(/\s+/).length > Math.ceil(duration * 3)) throw new Error('SCRIPT_TOO_LONG');
  return AdvertisementScriptSchema.parse(v);
}
export function mergeCreative(current: AdvertisementScript, patch: Record<string, unknown>) {
  const merged = {
    ...current,
    ...patch,
    voiceDirection: { ...current.voiceDirection, ...((patch.voiceDirection as object) || {}) },
  };
  // Aggregates are editable only for one scene. Multiple scenes must be edited individually.
  for (const [key, sceneKey] of [
    ['script', 'dialogue'],
    ['audioScript', 'audioScript'],
    ['imagePrompt', 'imagePrompt'],
    ['videoPrompt', 'videoPrompt'],
    ['negativePrompt', 'negativePrompt'],
  ] as const) {
    if (patch[key] !== undefined) {
      if (patch.scenes !== undefined) throw new Error('EDIT_SCENES_OR_AGGREGATES');
      if (current.scenes.length !== 1) throw new Error('EDIT_INDIVIDUAL_SCENES');
      merged.scenes = [{ ...merged.scenes[0], [sceneKey]: patch[key] }];
    }
  }
  return merged;
}
