'use server';
/**
 * @fileOverview An AI flow to analyze and describe an audio clip.
 *
 * - describeSound - A function that takes an audio data URI and returns a description, tags, and mood.
 * - DescribeSoundInput - The input type for the describeSound function.
 * - DescribeSoundOutput - The return type for the describeSound function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DescribeSoundInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "An audio clip as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DescribeSoundInput = z.infer<typeof DescribeSoundInputSchema>;

const DescribeSoundOutputSchema = z.object({
  description: z.string().describe('A textual description of the audio content.'),
  tags: z.array(z.string()).describe('A list of 3-5 relevant tags for the audio.'),
  mood: z.string().describe('The perceived mood or atmosphere of the audio clip.'),
});
export type DescribeSoundOutput = z.infer<typeof DescribeSoundOutputSchema>;

export async function describeSound(input: DescribeSoundInput): Promise<DescribeSoundOutput> {
  return describeSoundFlow(input);
}

const prompt = ai.definePrompt({
  name: 'describeSoundPrompt',
  input: {schema: DescribeSoundInputSchema},
  output: {schema: DescribeSoundOutputSchema},
  prompt: `You are an expert audio analyst. A user has provided an audio clip.
Listen to the audio clip carefully.
Provide a concise, engaging description of what you hear.
Identify the main characteristics of the sound.
Suggest 3-5 relevant tags for the audio clip.
Describe the overall mood or atmosphere of the sound.

Audio Clip: {{media url=audioDataUri}}`,
});

const describeSoundFlow = ai.defineFlow(
  {
    name: 'describeSoundFlow',
    inputSchema: DescribeSoundInputSchema,
    outputSchema: DescribeSoundOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
