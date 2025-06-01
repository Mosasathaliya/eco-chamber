"use client";

import { Play, Pause, Download, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useState, useRef, useEffect, useCallback } from 'react';

interface AudioPlayerProps {
  audioUrl: string;
  showDownload?: boolean;
  fileName?: string;
  onEnded?: () => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioUrl, showDownload = false, fileName = "audio.wav", onEnded }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const audio = new Audio(audioUrl);
    audioRef.current = audio;

    const setAudioData = () => {
      setDuration(audio.duration);
      setCurrentTime(audio.currentTime);
      setIsReady(true);
    };

    const setAudioTime = () => setCurrentTime(audio.currentTime);
    const handleAudioEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0); // Reset to beginning
      if (onEnded) {
        onEnded();
      }
    };

    audio.addEventListener('loadeddata', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('ended', handleAudioEnded);
    
    // Preload audio metadata
    audio.load();


    return () => {
      audio.removeEventListener('loadeddata', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
      audio.removeEventListener('ended', handleAudioEnded);
      audio.pause();
      audioRef.current = null;
    };
  }, [audioUrl, onEnded]);

  const togglePlayPause = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      if (audioRef.current.currentTime === audioRef.current.duration) { // If ended, restart
        audioRef.current.currentTime = 0;
      }
      audioRef.current.play().catch(error => console.error("Error playing audio:", error));
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const handleSliderChange = (value: number[]) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = value[0];
    setCurrentTime(value[0]);
  };
  
  const formatTime = (timeInSeconds: number) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const handleRestart = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      if (!isPlaying) {
        audioRef.current.play().catch(error => console.error("Error playing audio:", error));
        setIsPlaying(true);
      }
    }
  };

  if (!isReady && !audioUrl.startsWith('blob:')) { // blob URLs might load faster, so less flicker
    return <div className="text-sm text-muted-foreground">Loading audio...</div>;
  }

  return (
    <div className="flex flex-col space-y-2 w-full p-2 rounded-md border bg-muted/50">
      <div className="flex items-center space-x-2">
        <Button variant="ghost" size="icon" onClick={togglePlayPause} disabled={!isReady}>
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </Button>
        <Button variant="ghost" size="icon" onClick={handleRestart} disabled={!isReady || currentTime === 0}>
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Slider
          value={[currentTime]}
          max={duration || 100} // Provide a default max if duration is 0
          step={0.1}
          onValueChange={handleSliderChange}
          disabled={!isReady}
          className="flex-grow"
          aria-label="Audio progress"
        />
        <span className="text-xs w-16 text-right text-muted-foreground tabular-nums">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        {showDownload && audioUrl && (
          <a href={audioUrl} download={fileName}>
            <Button variant="outline" size="icon">
              <Download className="h-4 w-4" />
            </Button>
          </a>
        )}
      </div>
    </div>
  );
};

export default AudioPlayer;
