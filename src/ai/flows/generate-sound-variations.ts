'use server';
/**
 * @fileOverview Generates variations of an audio clip using AI, applying effects like reverb, pitch changes, and distortion.
 *
 * - generateSoundVariations - A function that handles the generation of sound variations.
 * - GenerateSoundVariationsInput - The input type for the generateSoundVariations function.
 * - GenerateSoundVariationsOutput - The return type for the generateSoundVariations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSoundVariationsInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "An audio clip as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateSoundVariationsInput = z.infer<typeof GenerateSoundVariationsInputSchema>;

const GenerateSoundVariationsOutputSchema = z.object({
  variations: z.array(
    z.object({
      audioDataUri: z.string().describe('The audio variation as a data URI.'),
      description: z.string().describe('A description of the audio variation.').optional(),
    })
  ).describe('Array of sound variations.'),
});
export type GenerateSoundVariationsOutput = z.infer<typeof GenerateSoundVariationsOutputSchema>;

export async function generateSoundVariations(input: GenerateSoundVariationsInput): Promise<GenerateSoundVariationsOutput> {
  return generateSoundVariationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSoundVariationsPrompt',
  input: {schema: GenerateSoundVariationsInputSchema},
  output: {schema: GenerateSoundVariationsOutputSchema},
  prompt: `You are a sound design expert. A user has provided an audio clip. You will generate 3 variations of the audio clip, using different audio effects and sonic manipulations, such as reverb, pitch changes, and distortion.  Return the audio variations as data URIs, along with a description of each. 

Audio Clip: {{media url=audioDataUri}}`,
});

const generateSoundVariationsFlow = ai.defineFlow(
  {
    name: 'generateSoundVariationsFlow',
    inputSchema: GenerateSoundVariationsInputSchema,
    outputSchema: GenerateSoundVariationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
