
"use client";

import { useState, useRef, useCallback } from 'react';
import { useToast } from "@/hooks/use-toast";

export const useAudioRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  const startRecording = useCallback(async () => {
    if (isRecording) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        let blobType = 'audio/webm'; // A sensible default
        if (audioChunksRef.current.length > 0 && audioChunksRef.current[0].type) {
          blobType = audioChunksRef.current[0].type;
        }
        
        const completeBlob = new Blob(audioChunksRef.current, { type: blobType });
        
        if (completeBlob.size === 0) {
          console.warn("Recorded audio blob is empty. This might happen with very short recordings.");
          // Optionally, inform the user or handle this case specifically
          // For now, we'll still set it, and the AI will likely return no transcription.
        }

        setAudioBlob(completeBlob);
        const url = URL.createObjectURL(completeBlob);
        setAudioURL(url);
        stream.getTracks().forEach(track => track.stop()); // Stop microphone access
      };
      
      mediaRecorderRef.current.onerror = (event) => {
        console.error("MediaRecorder error:", event);
        toast({
          title: "Recording Error",
          description: "An error occurred during recording.",
          variant: "destructive",
        });
        setIsRecording(false);
         stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setAudioBlob(null); // Clear previous recording
      setAudioURL(null);
      toast({
        title: "Recording Started",
        description: "Your microphone is now active.",
      });
    } catch (err) {
      console.error("Error accessing microphone:", err);
      toast({
        title: "Microphone Access Denied",
        description: "Please allow microphone access to record audio.",
        variant: "destructive",
      });
      setIsRecording(false);
    }
  }, [isRecording, toast]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast({
        title: "Recording Stopped",
        description: "Your audio has been recorded.",
      });
    }
  }, [isRecording, toast]);

  const resetRecording = useCallback(() => {
    setIsRecording(false);
    setAudioBlob(null);
    if (audioURL) {
      URL.revokeObjectURL(audioURL);
    }
    setAudioURL(null);
    audioChunksRef.current = [];
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
  }, [audioURL]);

  return { isRecording, audioBlob, audioURL, startRecording, stopRecording, resetRecording };
};

