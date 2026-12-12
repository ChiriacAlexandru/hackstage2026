import {
  BadGatewayException,
  Injectable,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { z } from 'zod';

const voiceConfig = z.record(z.string().uuid(), z.string().regex(/^[a-zA-Z0-9_-]+$/));
const speechResponse = z.object({ audio_data: z.string().regex(/^[A-Za-z0-9+/]+={0,2}$/) });

@Injectable()
export class MistralSpeechProvider {
  requireVoice(creatorId: string) {
    const apiKey = process.env.MISTRAL_API_KEY?.trim();
    if (!apiKey) throw new ServiceUnavailableException('Mistral TTS nu este configurat.');

    let configuredVoices: unknown;
    try {
      configuredVoices = JSON.parse(process.env.MISTRAL_CREATOR_VOICES || '{}');
    } catch {
      throw new ServiceUnavailableException('Configurația vocilor Mistral este invalidă.');
    }
    const voices = voiceConfig.safeParse(configuredVoices);
    if (!voices.success)
      throw new ServiceUnavailableException('Configurația vocilor Mistral este invalidă.');
    const voiceId = voices.data[creatorId];
    if (!voiceId)
      throw new UnprocessableEntityException('Creatorul selectat nu are o voce Mistral configurată.');
    return { apiKey, voiceId };
  }

  async synthesize(creatorId: string, input: string) {
    const { apiKey, voiceId } = this.requireVoice(creatorId);
    try {
      const response = await fetch('https://api.mistral.ai/v1/audio/speech', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: process.env.MISTRAL_TTS_MODEL || 'voxtral-mini-tts-3-0',
          input,
          voice_id: voiceId,
          response_format: 'mp3',
        }),
        signal: AbortSignal.timeout(60_000),
      });
      if (!response.ok) throw new Error('MISTRAL_SPEECH_REQUEST_FAILED');
      const { audio_data: audioBase64 } = speechResponse.parse(await response.json());
      return { audioBase64 };
    } catch {
      throw new BadGatewayException('Mistral nu a putut genera audio. Încearcă din nou.');
    }
  }
}
