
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
  currentLanguage?: 'en' | 'ar';
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioUrl, showDownload = false, fileName = "audio.wav", onEnded, currentLanguage = 'en' }) => {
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
      setCurrentTime(0); 
      if (onEnded) {
        onEnded();
      }
    };

    audio.addEventListener('loadeddata', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('ended', handleAudioEnded);
    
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
      if (audioRef.current.currentTime === audioRef.current.duration) { 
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

  if (!isReady && !audioUrl.startsWith('blob:')) { 
    return <div className="text-sm text-muted-foreground" dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}>{currentLanguage === 'ar' ? 'جار تحميل الصوت...' : 'Loading audio...'}</div>;
  }

  return (
    <div className="flex flex-col space-y-2 w-full p-2 rounded-md border bg-muted/50" dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex items-center space-x-2">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={togglePlayPause} 
          disabled={!isReady}
          aria-label={isPlaying ? (currentLanguage === 'ar' ? 'إيقاف مؤقت' : 'Pause') : (currentLanguage === 'ar' ? 'تشغيل' : 'Play')}
        >
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleRestart} 
          disabled={!isReady || currentTime === 0}
          aria-label={currentLanguage === 'ar' ? 'إعادة تشغيل' : 'Restart'}
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Slider
          value={[currentTime]}
          max={duration || 100} 
          step={0.1}
          onValueChange={handleSliderChange}
          disabled={!isReady}
          className="flex-grow"
          aria-label={currentLanguage === 'ar' ? 'تقدم الصوت' : "Audio progress"}
          dir="ltr" // Slider should always be LTR for usability
        />
        <span className="text-xs w-16 text-right text-muted-foreground tabular-nums">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        {showDownload && audioUrl && (
          <a href={audioUrl} download={fileName} aria-label={currentLanguage === 'ar' ? 'تحميل' : 'Download'}>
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
