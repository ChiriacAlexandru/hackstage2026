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
  hasVoice(creatorId: string): boolean {
    try {
      this.requireVoice(creatorId);
      return true;
    } catch {
      return false;
    }
  }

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
      throw new UnprocessableEntityException(
        'Creatorul selectat nu are o voce Mistral configurată.',
      );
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
      if (!response.ok) {
        if (response.status === 402) {
          const body = await response.json().catch(() => null);
          const providerCode = body?.code ?? body?.error?.code;
          const code = /^23\d{2}$/.test(String(providerCode)) ? Number(providerCode) : undefined;
          const detail =
            code === 2308
              ? 'Soldul de credite al organizației Mistral a fost epuizat.'
              : code === 2302
                ? 'Verifică plata eșuată în contul organizației Mistral.'
                : code && code >= 2309 && code <= 2313
                  ? 'A fost atinsă o limită de cheltuieli în organizația Mistral.'
                  : 'Verifică facturarea, soldul și limitele de consum API ale organizației asociate cheii Mistral.';
          throw new BadGatewayException(
            `Mistral a blocat generarea vocii din motive de facturare (HTTP 402${code ? `, cod ${code}` : ''}). ${detail}`,
          );
        }
        const detail =
          response.status === 401 || response.status === 403
            ? 'Verifică cheia Mistral și accesul la voce.'
            : response.status === 400 || response.status === 404 || response.status === 422
              ? 'Verifică ID-ul vocii Mistral și modelul configurat.'
              : 'Încearcă din nou după ce verifici starea serviciului Mistral.';
        throw new BadGatewayException(
          `Vocea nu a putut fi generată (Mistral HTTP ${response.status}). ${detail}`,
        );
      }
      const { audio_data: audioBase64 } = speechResponse.parse(await response.json());
      return { audioBase64 };
    } catch (error) {
      if (error instanceof BadGatewayException) throw error;
      if (error instanceof z.ZodError || error instanceof SyntaxError) {
        throw new BadGatewayException(
          'Mistral a răspuns, dar nu a returnat un fișier audio valid.',
        );
      }
      throw new BadGatewayException(
        'Serverul nu a primit un răspuns de la Mistral. Verifică accesul la api.mistral.ai și încearcă din nou.',
      );
    }
  }
}
