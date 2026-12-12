import type { AdvertisementScript } from './schemas/advertisement-script.schema';
// Contracts only: no SDKs or external calls for future production stages.
export interface AuthorizedProductionInput {
  scriptId: string;
  version: number;
  collaborationId: string;
  influencerId: string;
  content: AdvertisementScript;
}
export interface ImageStage {
  generate(
    input: AuthorizedProductionInput,
    sceneNumber: number,
    referenceAssets: { product: string; influencer: string },
  ): Promise<{ imageUrl: string }>;
}
export interface SpeechStage {
  generate(
    input: AuthorizedProductionInput,
    authorizedVoiceId: string,
  ): Promise<{ audioUrl: string; durationSeconds: number }>;
}
export interface VideoStage {
  generate(
    input: AuthorizedProductionInput,
    imageUrl: string,
    sceneNumber: number,
  ): Promise<{ videoUrl: string }>;
}
export interface LipSyncStage {
  synchronize(videoUrl: string, audioUrl: string): Promise<{ videoUrl: string }>;
}
export interface CompositionStage {
  compose(input: AuthorizedProductionInput, scenes: string[]): Promise<{ videoUrl: string }>;
}
export interface ReviewStage {
  submit(input: AuthorizedProductionInput, videoUrl: string): Promise<{ reviewId: string }>;
}
