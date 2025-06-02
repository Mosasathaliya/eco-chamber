
'use server';
/**
 * @fileOverview An AI flow to transcribe speech from one language and translate it to another.
 *
 * - translateSpeech - A function that takes an audio data URI, source language, and target language,
 *   then returns the original transcription and the translated text.
 * - TranslateSpeechInput - The input type for the translateSpeech function.
 * - TranslateSpeechOutput - The return type for the translateSpeech function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateSpeechInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "An audio clip as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  sourceLanguageName: z.string().describe('The name of the language spoken in the audio (e.g., "Arabic").'),
  targetLanguageName: z.string().describe('The name of the language to translate the text to (e.g., "English").'),
});
export type TranslateSpeechInput = z.infer<typeof TranslateSpeechInputSchema>;

const TranslateSpeechOutputSchema = z.object({
  originalTranscription: z.string().describe('The transcribed text in the source language.'),
  translatedText: z.string().describe('The translated text in the target language.'),
});
export type TranslateSpeechOutput = z.infer<typeof TranslateSpeechOutputSchema>;

export async function translateSpeech(input: TranslateSpeechInput): Promise<TranslateSpeechOutput> {
  return translateSpeechFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateSpeechPrompt',
  input: {schema: TranslateSpeechInputSchema},
  output: {schema: TranslateSpeechOutputSchema},
  prompt: `You are an expert multilingual assistant.
You will be provided with an audio clip, the name of the language spoken in it ({{sourceLanguageName}}), and a target language for translation ({{targetLanguageName}}).

Your task is to perform the following two steps:
1. Transcribe the audio from the {{sourceLanguageName}} language into text.
2. Translate the transcribed {{sourceLanguageName}} text into the {{targetLanguageName}} language.

Audio Clip: {{media url=audioDataUri}}

Please provide the original transcription in {{sourceLanguageName}} and the final translation in {{targetLanguageName}}.
Ensure the output strictly follows the defined schema.
`,
});

const translateSpeechFlow = ai.defineFlow(
  {
    name: 'translateSpeechFlow',
    inputSchema: TranslateSpeechInputSchema,
    outputSchema: TranslateSpeechOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
        throw new Error('AI failed to produce an output for speech translation.');
    }
    return output;
  }
);
