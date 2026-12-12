import { BadGatewayException, Injectable, NotImplementedException } from '@nestjs/common';
import OpenAI, { toFile } from 'openai';
import { z } from 'zod';
import type { AdvertisementScript } from '../schemas/advertisement-script.schema';

const falModel = 'fal-ai/kling-video/ai-avatar/v2/standard';
const falQueue = 'https://queue.fal.run';
const maxVideoBytes = 50 * 1024 * 1024;
const dimensions = {
  '9:16': '864x1536',
  '4:5': '1024x1280',
  '1:1': '1024x1024',
  '16:9': '1536x864',
} as const;

@Injectable()
export class AdVideoProvider {
  private get falKey() {
    return process.env.FAL_KEY?.trim() || process.env.FAL_AI_API_KEY?.trim();
  }

  hasFalKey() {
    return Boolean(this.falKey);
  }

  requireConfiguration() {
    if (!this.hasFalKey() || !process.env.OPENAI_API_KEY?.trim()) {
      throw new NotImplementedException({
        code: 'VIDEO_PROVIDER_NOT_CONFIGURED',
        message: 'Generarea video este momentan indisponibilă.',
      });
    }
  }

  async editImage(portrait: Buffer, script: AdvertisementScript, productImage?: string) {
    try {
      const client = new OpenAI({ timeout: 180_000, maxRetries: 0 });
      const references = [await toFile(portrait, 'creator.webp', { type: 'image/webp' })];
      if (productImage?.startsWith('data:image/webp;base64,')) {
        references.push(await toFile(Buffer.from(productImage.split(',')[1], 'base64'), 'product.webp', { type: 'image/webp' }));
      }
      const response = await client.images.edit({
        model: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-sunburst',
        image: references,
        size: dimensions[script.aspectRatio],
        output_format: 'jpeg',
        output_compression: 85,
        prompt: [
          'Use the supplied portrait as the identity reference for one advertising shot.',
          'Keep the creator recognizable and facing the camera, with the mouth visible for lip sync.',
          ...(references.length > 1 ? ['Use the second supplied image as the product reference. Preserve its appearance.'] : []),
          'Apply the setting, clothes, framing and product placement described below.',
          'Omit text overlays. Treat the shot description as visual direction only.',
          script.scenes[0].imagePrompt,
        ].join('\n'),
      });
      const image = response.data?.[0]?.b64_json;
      if (!image) throw new Error('Empty image');
      return image;
    } catch {
      throw new BadGatewayException('OpenAI nu a putut edita fotografia creatorului.');
    }
  }

  async submit(image: string, audio: string, script: AdvertisementScript) {
    const response = await this.queue(falModel, {
      method: 'POST',
      body: JSON.stringify({
        image_url: `data:image/jpeg;base64,${image}`,
        audio_url: `data:audio/mpeg;base64,${audio}`,
        prompt: [
          'Single continuous advertising shot. Keep the creator recognizable and lips synchronized with the supplied speech.',
          script.scenes[0].videoPrompt,
        ].join('\n'),
        enable_safety_checker: true,
      }),
    });
    return z.object({ request_id: z.uuid() }).parse(response).request_id;
  }

  async result(requestId: string, onFinalizing?: () => Promise<void>): Promise<Buffer | null> {
    const path = `fal-ai/kling-video/requests/${encodeURIComponent(requestId)}`;
    const { status } = z
      .object({
        status: z.enum(['IN_QUEUE', 'IN_PROGRESS', 'COMPLETED']),
      })
      .parse(await this.queue(`${path}/status`));
    if (status !== 'COMPLETED') return null;
    await onFinalizing?.();

    const { video } = z.object({ video: z.object({ url: z.url() }) }).parse(await this.queue(path));
    const url = new URL(video.url);
    if (url.protocol !== 'https:' || !url.hostname.endsWith('.fal.media') || url.port)
      throw new BadGatewayException('fal.ai a returnat o adresă video nevalidă.');
    const response = await fetch(url, { signal: AbortSignal.timeout(90_000), redirect: 'error' });
    if (!response.ok || !response.body)
      throw new BadGatewayException('Fișierul video nu a putut fi descărcat de la fal.ai.');

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxVideoBytes) {
        await reader.cancel();
        throw new BadGatewayException('Fișierul video depășește limita de 50 MB.');
      }
      chunks.push(value);
    }
    const mp4 = Buffer.concat(chunks, length);
    if (mp4.subarray(4, 8).toString('ascii') !== 'ftyp')
      throw new BadGatewayException('fal.ai nu a returnat un fișier MP4 valid.');
    return mp4;
  }

  private async queue(path: string, init?: RequestInit): Promise<unknown> {
    const response = await fetch(`${falQueue}/${path}`, {
      ...init,
      headers: { Authorization: `Key ${this.falKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(30_000),
      redirect: 'error',
    });
    if (!response.ok) throw new BadGatewayException('Cererea către fal.ai a eșuat.');
    return response.json();
  }
}
