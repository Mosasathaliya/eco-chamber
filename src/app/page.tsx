"use client";

import type { NextPage } from 'next';
import { useState, useCallback, useId } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, Square, Loader2, Sparkles, AlertTriangle, Info } from 'lucide-react';
import { generateSoundVariations, type GenerateSoundVariationsInput } from '@/ai/flows/generate-sound-variations';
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

  const { toast } = useToast();
  const uniqueId = useId();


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
    setVariations([]); // Clear previous variations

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

  const toggleFavorite = useCallback((id: string) => {
    setVariations(prev =>
      prev.map(v => (v.id === id ? { ...v, isFavorite: !v.isFavorite } : v))
    );
  }, []);

  const handleShare = useCallback(async (audioDataUri: string, description: string) => {
    const shareData = {
      title: 'Echo Chamber Sound',
      text: `Check out this sound I created with Echo Chamber: ${description}`,
      // url: window.location.href, // Optional: share the app's URL
    };
    try {
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
         // Attempt to share a dummy file to check if file sharing is supported for audio
        const dummyBlob = new Blob(['dummy audio content'], { type: 'audio/wav' });
        const dummyFile = new File([dummyBlob], "shared_sound.wav", { type: 'audio/wav' });
        
        // Data URIs are not reliably shareable as files.
        // For a real app, upload the audio and share the URL.
        // Here, we'll just share text.
        await navigator.share(shareData);
        toast({ title: "Shared!", description: "Sound details shared successfully." });
      } else {
        // Fallback for browsers that don't support web share or file sharing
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
      resetRecording(); // Reset previous recording before starting a new one
      setVariations([]); // Clear old variations when new recording starts
      setError(null);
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
                <Button
                  onClick={handleGenerateVariations}
                  disabled={isLoadingVariations || !audioBlob}
                  size="lg"
                  className="w-48 gap-2 bg-accent text-accent-foreground hover:bg-accent/90 transition-all duration-300 ease-in-out transform hover:scale-105"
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
              </div>
            )}
          </CardContent>
        </Card>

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
        
        {!audioURL && !isRecording && !isLoadingVariations && variations.length === 0 && (
           <Card className="w-full p-8 text-center bg-card/50">
            <CardContent className="flex flex-col items-center space-y-3">
              <Info className="h-12 w-12 text-primary" />
              <p className="text-xl font-semibold">Welcome to the Echo Chamber</p>
              <p className="text-muted-foreground">
                Record an audio clip using the button above. Then, unleash the AI to generate unique sound variations.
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
