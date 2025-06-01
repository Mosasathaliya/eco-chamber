import type { GenerateSoundVariationsOutput } from '@/ai/flows/generate-sound-variations';

export interface UIVariation extends GenerateSoundVariationsOutput['variations'][0] {
  id: string;
  isFavorite: boolean;
}
