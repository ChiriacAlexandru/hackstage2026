import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import { AdvertisementScriptSchema } from '../schemas/advertisement-script.schema';
import { creativeDirectorSystemPrompt } from '../prompts/creative-director.prompt';
export class GenerationError extends Error {
  constructor(public readonly code: string) {
    super(code);
  }
}
export interface CreativeGeneration {
  content: unknown;
  model: string;
  inputTokens: number;
  outputTokens: number;
  durationMs: number;
}
export const CREATIVE_PROVIDER = Symbol('CREATIVE_PROVIDER');
export interface CreativeProvider {
  generate(context: unknown, instructions: string, reference: unknown): Promise<CreativeGeneration>;
}
export function interpretResponse(response: any): CreativeGeneration {
  if (
    response.output?.some(
      (item: any) =>
        item.type === 'message' && item.content?.some((c: any) => c.type === 'refusal'),
    )
  )
    throw new GenerationError('MODEL_REFUSAL');
  if (response.status !== 'completed') throw new GenerationError('INCOMPLETE_RESPONSE');
  if (!response.output_parsed) throw new GenerationError('INVALID_STRUCTURED_OUTPUT');
  return {
    content: response.output_parsed,
    model: response.model,
    inputTokens: response.usage?.input_tokens || 0,
    outputTokens: response.usage?.output_tokens || 0,
    durationMs: 0,
  };
}
@Injectable()
export class OpenAiProvider implements CreativeProvider {
  async generate(context: unknown, additionalInstructions: string, referenceContent: unknown) {
    if (!process.env.OPENAI_API_KEY) throw new GenerationError('OPENAI_NOT_CONFIGURED');
    const started = Date.now();
    const timeout = Number(process.env.OPENAI_SCRIPT_TIMEOUT_MS || 60000);
    const maxTokens = Number(process.env.OPENAI_SCRIPT_MAX_OUTPUT_TOKENS || 6000);
    if (
      !Number.isInteger(timeout) ||
      timeout < 1000 ||
      timeout > 120000 ||
      !Number.isInteger(maxTokens) ||
      maxTokens < 500 ||
      maxTokens > 16000
    )
      throw new GenerationError('INVALID_OPENAI_CONFIGURATION');
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout, maxRetries: 1 });
    try {
      const response = await client.responses.parse(
        {
          model: process.env.OPENAI_SCRIPT_MODEL || 'gpt-4.1-mini',
          store: false,
          max_output_tokens: maxTokens,
          input: [
            { role: 'system', content: creativeDirectorSystemPrompt },
            {
              role: 'user',
              content: JSON.stringify({
                campaignContext: context,
                additionalInstructions,
                referenceContent,
              }, (key, value) => key === "imageUrl" && typeof value === "string" && value.startsWith("data:") ? "[Product reference image available]" : value),
            },
          ],
          text: { format: zodTextFormat(AdvertisementScriptSchema, 'advertisement_script') },
        },
        { signal: AbortSignal.timeout(timeout * 2 + 5000) },
      );
      return { ...interpretResponse(response), durationMs: Date.now() - started };
    } catch (e: any) {
      if (e instanceof GenerationError) throw e;
      if (
        e instanceof OpenAI.APIConnectionTimeoutError ||
        e.name === 'TimeoutError' ||
        e.name === 'AbortError'
      )
        throw new GenerationError('PROVIDER_TIMEOUT');
      if (e.name === 'ZodError' || e.name === 'SyntaxError')
        throw new GenerationError('INVALID_STRUCTURED_OUTPUT');
      throw new GenerationError(
        e.status === 429
          ? 'PROVIDER_RATE_LIMIT'
          : e.status === 401
            ? 'PROVIDER_AUTH_ERROR'
            : 'PROVIDER_ERROR',
      );
    }
  }
}
