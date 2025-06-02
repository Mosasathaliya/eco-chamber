
'use server';
/**
 * @fileOverview An AI flow to translate specific UI text elements to Arabic.
 *
 * - translatePageTextsToArabic - A function that takes English UI texts and returns their Arabic translations.
 * - PageTextTranslationInput - The input type for the function.
 * - PageTextTranslationOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z}from 'genkit';

const PageTextTranslationInputSchema = z.object({
  createYourEcho: z.string().describe("Text: 'Create Your Echo'"),
  recordAudioPromptDefault: z.string().describe("Text: 'Record a short audio clip to begin.'"),
  recordAudioPromptRecording: z.string().describe("Text: 'Recording in progress...'"),
  recordButtonDefaultText: z.string().describe("Text: 'Record Audio'"),
  recordButtonRecordingText: z.string().describe("Text: 'Stop Recording'"),
  switchToArabicButtonText: z.string().describe("Text: 'Switch to Arabic'"),
  switchToEnglishButtonText: z.string().describe("Text: 'Switch to English'"),
  yourRecordingTitle: z.string().describe("Text: 'Your Recording:'"),
  analyzeSoundButton: z.string().describe("Text: 'Analyze Sound'"),
  generateVariationsButton: z.string().describe("Text: 'Generate Variations'"),
  translateVoiceButton: z.string().describe("Text: 'Translate Voice'"),
  aiSoundAnalysisTitle: z.string().describe("Text: 'AI Sound Analysis'"),
  descriptionLabel: z.string().describe("Text: 'Description:'"),
  moodLabel: z.string().describe("Text: 'Mood:'"),
  tagsLabel: z.string().describe("Text: 'Tags:'"),
  analyzingText: z.string().describe("Text: 'Analyzing...'"),
  generatingText: z.string().describe("Text: 'Generating...'"),
  translatingText: z.string().describe("Text: 'Translating...'"),
  aiListeningText: z.string().describe("Text: 'AI is listening and analyzing your sound...'"),
  speechTranslationTitle: z.string().describe("Text: 'Speech Translation (Arabic to English)'"),
  aiTranscribingText: z.string().describe("Text: 'AI is transcribing and translating your speech...'"),
  originalTranscriptionLabel: z.string().describe("Text: 'Original Transcription (Arabic):'"),
  englishTranslationLabel: z.string().describe("Text: 'English Translation:'"),
  playButtonText: z.string().describe("Text: 'Play'"),
  stopButtonText: z.string().describe("Text: 'Stop'"),
  soundVariationsTitle: z.string().describe("Text: 'Sound Variations'"),
  echoesFormingText: z.string().describe("Text: 'Echoes are forming... AI is crafting your sounds.'"),
  welcomeTitle: z.string().describe("Text: 'Welcome to Echo Chamber!'"),
  welcomeMessage: z.string().describe("Text: 'Click the record button above to start creating your unique sound echoes. Let the AI surprise you!'"),
  footerText: z.string().describe("Text: '© {year} Echo Chamber. Sounds processed by AI.'")
});
export type PageTextTranslationInput = z.infer<typeof PageTextTranslationInputSchema>;

const PageTextTranslationOutputSchema = z.object({
  createYourEcho: z.string(),
  recordAudioPromptDefault: z.string(),
  recordAudioPromptRecording: z.string(),
  recordButtonDefaultText: z.string(),
  recordButtonRecordingText: z.string(),
  switchToArabicButtonText: z.string(),
  switchToEnglishButtonText: z.string(),
  yourRecordingTitle: z.string(),
  analyzeSoundButton: z.string(),
  generateVariationsButton: z.string(),
  translateVoiceButton: z.string(),
  aiSoundAnalysisTitle: z.string(),
  descriptionLabel: z.string(),
  moodLabel: z.string(),
  tagsLabel: z.string(),
  analyzingText: z.string(),
  generatingText: z.string(),
  translatingText: z.string(),
  aiListeningText: z.string(),
  speechTranslationTitle: z.string(),
  aiTranscribingText: z.string(),
  originalTranscriptionLabel: z.string(),
  englishTranslationLabel: z.string(),
  playButtonText: z.string(),
  stopButtonText: z.string(),
  soundVariationsTitle: z.string(),
  echoesFormingText: z.string(),
  welcomeTitle: z.string(),
  welcomeMessage: z.string(),
  footerText: z.string(),
});
export type PageTextTranslationOutput = z.infer<typeof PageTextTranslationOutputSchema>;

export async function translatePageTextsToArabic(input: PageTextTranslationInput): Promise<PageTextTranslationOutput> {
  return translatePageTextsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translatePageTextsPrompt',
  input: {schema: PageTextTranslationInputSchema},
  output: {schema: PageTextTranslationOutputSchema},
  prompt: `You are an expert UI translator. Translate the following English UI text elements to Arabic.
Ensure the translations are concise, accurate, and suitable for a web application interface.

Translate these exact strings:
- createYourEcho: "{{createYourEcho}}"
- recordAudioPromptDefault: "{{recordAudioPromptDefault}}"
- recordAudioPromptRecording: "{{recordAudioPromptRecording}}"
- recordButtonDefaultText: "{{recordButtonDefaultText}}"
- recordButtonRecordingText: "{{recordButtonRecordingText}}"
- switchToArabicButtonText: "{{switchToArabicButtonText}}"
- switchToEnglishButtonText: "{{switchToEnglishButtonText}}"
- yourRecordingTitle: "{{yourRecordingTitle}}"
- analyzeSoundButton: "{{analyzeSoundButton}}"
- generateVariationsButton: "{{generateVariationsButton}}"
- translateVoiceButton: "{{translateVoiceButton}}"
- aiSoundAnalysisTitle: "{{aiSoundAnalysisTitle}}"
- descriptionLabel: "{{descriptionLabel}}"
- moodLabel: "{{moodLabel}}"
- tagsLabel: "{{tagsLabel}}"
- analyzingText: "{{analyzingText}}"
- generatingText: "{{generatingText}}"
- translatingText: "{{translatingText}}"
- aiListeningText: "{{aiListeningText}}"
- speechTranslationTitle: "{{speechTranslationTitle}}"
- aiTranscribingText: "{{aiTranscribingText}}"
- originalTranscriptionLabel: "{{originalTranscriptionLabel}}"
- englishTranslationLabel: "{{englishTranslationLabel}}"
- playButtonText: "{{playButtonText}}"
- stopButtonText: "{{stopButtonText}}"
- soundVariationsTitle: "{{soundVariationsTitle}}"
- echoesFormingText: "{{echoesFormingText}}"
- welcomeTitle: "{{welcomeTitle}}"
- welcomeMessage: "{{welcomeMessage}}"
- footerText: "{{footerText}}"


Return the translations strictly in the specified JSON output schema format.`,
});

const translatePageTextsFlow = ai.defineFlow(
  {
    name: 'translatePageTextsFlow',
    inputSchema: PageTextTranslationInputSchema,
    outputSchema: PageTextTranslationOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI failed to produce translation output.');
    }
    return output;
  }
);

