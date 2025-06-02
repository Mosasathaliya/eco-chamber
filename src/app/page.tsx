
"use client";

import type { NextPage } from 'next';
import { useState, useCallback, useId, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, Square, Loader2, Sparkles, AlertTriangle, Info, Tags, Type, Activity, Languages, Play, Pause } from 'lucide-react';
import { generateSoundVariations, type GenerateSoundVariationsInput } from '@/ai/flows/generate-sound-variations';
import { describeSound, type DescribeSoundInput, type DescribeSoundOutput } from '@/ai/flows/describe-sound-flow';
import { translateSpeech, type TranslateSpeechInput, type TranslateSpeechOutput } from '@/ai/flows/translate-speech-flow';
import { useToast } from "@/hooks/use-toast";
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { blobToDataURL } from '@/lib/utils';
import AudioPlayer from '@/components/AudioPlayer';
import SoundVariationCard from '@/components/SoundVariationCard';
import Header from '@/components/Header';
import type { UIVariation } from '@/types';

const Home: NextPage = () => {
  const { isRecording, audioBlob, audioURL, startRecording, stopRecording, resetRecording } = useAudioRecorder();
  
  const [variations, setVariations] = useState<UIVariation[]>([]);
  const [isLoadingVariations, setIsLoadingVariations] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [soundDescription, setSoundDescription] = useState<string | null>(null);
  const [soundTags, setSoundTags] = useState<string[]>([]);
  const [soundMood, setSoundMood] = useState<string | null>(null);
  const [isLoadingDescription, setIsLoadingDescription] = useState(false);
  const [descriptionError, setDescriptionError] = useState<string | null>(null);

  const [translationResult, setTranslationResult] = useState<TranslateSpeechOutput | null>(null);
  const [isLoadingTranslation, setIsLoadingTranslation] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [isSpeakingTranslation, setIsSpeakingTranslation] = useState(false);

  const { toast } = useToast();
  const uniqueId = useId();
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);


  const handleGenerateVariations = useCallback(async () => {
    if (!audioBlob) {
      toast({
        title: "No Audio Recorded",
        description: "Please record an audio clip first.",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingVariations(true);
    setError(null);
    setVariations([]); 

    try {
      const audioDataUri = await blobToDataURL(audioBlob);
      const input: GenerateSoundVariationsInput = { audioDataUri };
      const result = await generateSoundVariations(input);

      if (result && result.variations) {
        const newVariations = result.variations.map((v, index) => ({
          ...v,
          id: `${uniqueId}-variation-${index}`,
          isFavorite: false,
        }));
        setVariations(newVariations);
        toast({
          title: "Variations Generated!",
          description: `${result.variations.length} new sound variations are ready.`,
        });
      } else {
        throw new Error("AI did not return valid variations.");
      }
    } catch (err) {
      console.error("Error generating variations:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setError(`Failed to generate variations: ${errorMessage}`);
      toast({
        title: "Generation Failed",
        description: `Could not generate sound variations. ${errorMessage}`,
        variant: "destructive",
      });
    } finally {
      setIsLoadingVariations(false);
    }
  }, [audioBlob, toast, uniqueId]);

  const handleDescribeSound = useCallback(async () => {
    if (!audioBlob) {
      toast({
        title: "No Audio Recorded",
        description: "Please record an audio clip first to describe it.",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingDescription(true);
    setDescriptionError(null);
    setSoundDescription(null);
    setSoundTags([]);
    setSoundMood(null);

    try {
      const audioDataUri = await blobToDataURL(audioBlob);
      const input: DescribeSoundInput = { audioDataUri };
      const result = await describeSound(input);

      if (result) {
        setSoundDescription(result.description);
        setSoundTags(result.tags);
        setSoundMood(result.mood);
        toast({
          title: "Sound Analyzed!",
          description: "The AI has described your sound.",
        });
      } else {
        throw new Error("AI did not return a valid description.");
      }
    } catch (err) {
      console.error("Error describing sound:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setDescriptionError(`Failed to describe sound: ${errorMessage}`);
      toast({
        title: "Analysis Failed",
        description: `Could not describe the sound. ${errorMessage}`,
        variant: "destructive",
      });
    } finally {
      setIsLoadingDescription(false);
    }
  }, [audioBlob, toast]);

  const handleTranslateSpeech = useCallback(async () => {
    if (!audioBlob) {
      toast({
        title: "No Audio Recorded",
        description: "Please record an audio clip first to translate it.",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingTranslation(true);
    setTranslationError(null);
    setTranslationResult(null);
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeakingTranslation(false);
    }

    try {
      const audioDataUri = await blobToDataURL(audioBlob);
      const input: TranslateSpeechInput = { 
        audioDataUri,
        sourceLanguageName: "Arabic",
        targetLanguageName: "English"
      };
      const result = await translateSpeech(input);

      if (result && result.originalTranscription && result.translatedText) {
        setTranslationResult(result);
        toast({
          title: "Speech Translated!",
          description: "Your speech has been transcribed and translated.",
        });
      } else {
        throw new Error("AI did not return a valid transcription and translation.");
      }
    } catch (err) {
      console.error("Error translating speech:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
      setTranslationError(`Failed to translate speech: ${errorMessage}`);
      toast({
        title: "Translation Failed",
        description: `Could not translate the speech. ${errorMessage}`,
        variant: "destructive",
      });
    } finally {
      setIsLoadingTranslation(false);
    }
  }, [audioBlob, toast]);

  const handleTogglePlayTranslation = useCallback(() => {
    if (!translationResult?.translatedText || typeof window === 'undefined' || !window.speechSynthesis) {
      toast({ title: "TTS Error", description: "Text-to-Speech is not available or no text to speak.", variant: "destructive" });
      return;
    }

    if (isSpeakingTranslation) {
      window.speechSynthesis.cancel();
      setIsSpeakingTranslation(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(translationResult.translatedText);
      utterance.lang = 'en-US'; // Specify English for better voice selection
      utterance.onend = () => {
        setIsSpeakingTranslation(false);
      };
      utterance.onerror = (event) => {
        console.error('SpeechSynthesisUtterance.onerror', event);
        setIsSpeakingTranslation(false);
        toast({ title: "TTS Error", description: `Could not play translation: ${event.error}`, variant: "destructive" });
      };
      speechUtteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsSpeakingTranslation(true);
    }
  }, [isSpeakingTranslation, translationResult, toast]);

  useEffect(() => {
    // Cleanup: cancel speech synthesis if component unmounts or dependencies change
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        setIsSpeakingTranslation(false);
      }
    };
  }, []); // Empty dependency array ensures this runs once on mount and unmount

  // Stop speech if translationResult changes
   useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeakingTranslation(false);
    }
  }, [translationResult]);


  const toggleFavorite = useCallback((id: string) => {
    setVariations(prev =>
      prev.map(v => (v.id === id ? { ...v, isFavorite: !v.isFavorite } : v))
    );
  }, []);

  const handleShare = useCallback(async (audioDataUri: string, description: string) => {
    const shareData = {
      title: 'Echo Chamber Sound',
      text: `Check out this sound I created with Echo Chamber: ${description}`,
    };
    try {
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        toast({ title: "Shared!", description: "Sound details shared successfully." });
      } else {
        await navigator.clipboard.writeText(`Listen to this sound: ${description}. Created with Echo Chamber.`);
        toast({ title: "Copied to clipboard!", description: "Sound details copied. You can paste it to share." });
      }
    } catch (error) {
      console.error('Error sharing:', error);
      toast({ title: "Sharing failed", description: "Could not share the sound.", variant: "destructive" });
    }
  }, [toast]);

  const handleRecordButtonClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      resetRecording(); 
      setVariations([]); 
      setError(null);
      setSoundDescription(null);
      setSoundTags([]);
      setSoundMood(null);
      setDescriptionError(null);
      setTranslationResult(null);
      setTranslationError(null);
      if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      setIsSpeakingTranslation(false);
      startRecording();
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex flex-col items-center flex-grow w-full max-w-5xl px-4 py-8 space-y-8">
        <Card className="w-full shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl text-center font-headline text-primary">Create Your Echo</CardTitle>
            <CardDescription className="text-center">
              {isRecording ? "Recording in progress..." : "Record a short audio clip to begin."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-6">
            <Button
              onClick={handleRecordButtonClick}
              size="lg"
              variant={isRecording ? "destructive" : "default"}
              className="w-48 gap-2 transition-all duration-300 ease-in-out transform hover:scale-105"
              aria-live="polite"
              aria-label={isRecording ? "Stop recording" : "Start recording"}
            >
              {isRecording ? (
                <>
                  <Square className="h-6 w-6 animate-pulse" /> Stop Recording
                </>
              ) : (
                <>
                  <Mic className="h-6 w-6" /> Record Audio
                </>
              )}
            </Button>
            {audioURL && !isRecording && (
              <div className="w-full space-y-4 flex flex-col items-center">
                <h3 className="text-lg font-semibold">Your Recording:</h3>
                <AudioPlayer audioUrl={audioURL} showDownload fileName="original-recording.wav" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 w-full max-w-2xl">
                    <Button
                        onClick={handleDescribeSound}
                        disabled={isLoadingDescription || !audioBlob}
                        size="lg"
                        variant="outline"
                        className="w-full gap-2 border-primary text-primary hover:bg-primary/10 hover:text-primary transition-all duration-300 ease-in-out transform hover:scale-105"
                    >
                        {isLoadingDescription ? (
                        <>
                            <Loader2 className="h-6 w-6 animate-spin" /> Analyzing...
                        </>
                        ) : (
                        <>
                            <Type className="h-6 w-6" /> Analyze Sound
                        </>
                        )}
                    </Button>
                    <Button
                      onClick={handleGenerateVariations}
                      disabled={isLoadingVariations || !audioBlob}
                      size="lg"
                      className="w-full gap-2 bg-accent text-accent-foreground hover:bg-accent/90 transition-all duration-300 ease-in-out transform hover:scale-105"
                    >
                      {isLoadingVariations ? (
                        <>
                          <Loader2 className="h-6 w-6 animate-spin" /> Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-6 w-6" /> Generate Variations
                        </>
                      )}
                    </Button>
                    <Button
                        onClick={handleTranslateSpeech}
                        disabled={isLoadingTranslation || !audioBlob}
                        size="lg"
                        variant="outline"
                        className="w-full gap-2 border-primary text-primary hover:bg-primary/10 hover:text-primary transition-all duration-300 ease-in-out transform hover:scale-105 sm:col-span-2 lg:col-span-1"
                    >
                        {isLoadingTranslation ? (
                        <>
                            <Loader2 className="h-6 w-6 animate-spin" /> Translating...
                        </>
                        ) : (
                        <>
                            <Languages className="h-6 w-6" /> Translate Voice
                        </>
                        )}
                    </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {(isLoadingDescription || descriptionError || soundDescription) && (
            <Card className="w-full shadow-lg">
                <CardHeader>
                <CardTitle className="text-xl text-center font-headline text-primary">AI Sound Analysis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                {isLoadingDescription && (
                    <div className="flex flex-col items-center space-y-2 text-muted-foreground">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    <p>AI is listening and analyzing your sound...</p>
                    </div>
                )}
                {descriptionError && (
                    <div className="p-3 my-2 text-sm text-destructive-foreground bg-destructive rounded-md flex items-center gap-2 justify-center">
                    <AlertTriangle className="h-5 w-5"/> {descriptionError}
                    </div>
                )}
                {soundDescription && !isLoadingDescription && (
                    <div className="space-y-3">
                    <div>
                        <h4 className="font-semibold text-lg flex items-center gap-2"><Type className="h-5 w-5 text-primary" /> Description:</h4>
                        <p className="text-muted-foreground ml-7">{soundDescription}</p>
                    </div>
                    {soundMood && (
                        <div>
                        <h4 className="font-semibold text-lg flex items-center gap-2"><Activity className="h-5 w-5 text-primary" /> Mood:</h4>
                        <p className="text-muted-foreground ml-7">{soundMood}</p>
                        </div>
                    )}
                    {soundTags.length > 0 && (
                        <div>
                        <h4 className="font-semibold text-lg flex items-center gap-2"><Tags className="h-5 w-5 text-primary" /> Tags:</h4>
                        <div className="ml-7 flex flex-wrap gap-2 mt-1">
                            {soundTags.map((tag, index) => (
                            <span key={index} className="px-3 py-1 bg-secondary text-secondary-foreground text-xs rounded-full shadow-sm">
                                {tag}
                            </span>
                            ))}
                        </div>
                        </div>
                    )}
                    </div>
                )}
                </CardContent>
            </Card>
        )}
        
        {(isLoadingTranslation || translationError || translationResult) && (
          <Card className="w-full shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl text-center font-headline text-primary">Speech Translation (Arabic to English)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoadingTranslation && (
                <div className="flex flex-col items-center space-y-2 text-muted-foreground">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p>AI is transcribing and translating your speech...</p>
                </div>
              )}
              {translationError && (
                <div className="p-3 my-2 text-sm text-destructive-foreground bg-destructive rounded-md flex items-center gap-2 justify-center">
                  <AlertTriangle className="h-5 w-5"/> {translationError}
                </div>
              )}
              {translationResult && !isLoadingTranslation && (
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-lg">Original Transcription (Arabic):</h4>
                    <p className="text-muted-foreground p-2 border rounded-md bg-muted/30 mt-1" dir="rtl" lang="ar">{translationResult.originalTranscription}</p>
                  </div>
                  <div>
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold text-lg">English Translation:</h4>
                      <Button 
                        onClick={handleTogglePlayTranslation} 
                        variant="outline" 
                        size="sm" 
                        disabled={!translationResult?.translatedText || typeof window === 'undefined' || !window.speechSynthesis}
                        aria-label={isSpeakingTranslation ? "Stop speaking translation" : "Play translation"}
                      >
                        {isSpeakingTranslation ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        <span className="ml-2">{isSpeakingTranslation ? 'Stop' : 'Play'}</span>
                      </Button>
                    </div>
                    <p className="text-muted-foreground p-2 border rounded-md bg-muted/30 mt-1">{translationResult.translatedText}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}


        {(isLoadingVariations || error || variations.length > 0) && (
          <section className="w-full space-y-6">
            <h2 className="text-3xl font-headline font-bold text-center text-primary">Sound Variations</h2>
            {isLoadingVariations && (
              <div className="flex flex-col items-center space-y-2 text-muted-foreground">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p>Echoes are forming... AI is crafting your sounds.</p>
              </div>
            )}
            {error && (
              <div className="p-4 my-4 text-sm text-destructive-foreground bg-destructive rounded-md flex items-center gap-2 justify-center">
                <AlertTriangle className="h-5 w-5"/> {error}
              </div>
            )}
            {variations.length > 0 && !isLoadingVariations && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {variations.map(variation => (
                  <SoundVariationCard
                    key={variation.id}
                    variation={variation}
                    onToggleFavorite={toggleFavorite}
                    onShare={handleShare}
                  />
                ))}
              </div>
            )}
          </section>
        )}
        
        {!audioURL && !isRecording && !isLoadingVariations && variations.length === 0 && !isLoadingDescription && !soundDescription && !isLoadingTranslation && !translationResult && (
           <Card className="w-full p-8 text-center bg-card/50">
            <CardContent className="flex flex-col items-center space-y-3">
              <Info className="h-12 w-12 text-primary" />
              <p className="text-xl font-semibold">Welcome to the Echo Chamber</p>
              <p className="text-muted-foreground">
                Record an audio clip using the button above. Then, unleash the AI to analyze its content, translate it, or generate unique sound variations.
              </p>
            </CardContent>
          </Card>
        )}
      </main>
      <footer className="w-full py-4 px-4 text-center text-sm text-muted-foreground border-t border-border mt-auto">
        <p>&copy; {new Date().getFullYear()} Echo Chamber. Sounds processed by AI.</p>
      </footer>
    </div>
  );
};

export default Home;

