"use client";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Share2 } from 'lucide-react';
import AudioPlayer from './AudioPlayer';
import type { UIVariation } from '@/types';

interface SoundVariationCardProps {
  variation: UIVariation;
  onToggleFavorite: (id: string) => void;
  onShare: (audioDataUri: string, description: string) => void;
}

const SoundVariationCard: React.FC<SoundVariationCardProps> = ({ variation, onToggleFavorite, onShare }) => {
  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-primary/20 transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="text-lg text-primary truncate">{variation.description || "Sound Variation"}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <AudioPlayer audioUrl={variation.audioDataUri} showDownload fileName={`variation-${variation.id.substring(0,5)}.wav`}/>
      </CardContent>
      <CardFooter className="flex justify-between items-center gap-2">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => onToggleFavorite(variation.id)}
          aria-label={variation.isFavorite ? "Unfavorite" : "Favorite"}
        >
          <Star className={`h-5 w-5 transition-colors ${variation.isFavorite ? "fill-accent text-accent" : "text-muted-foreground hover:text-accent"}`} />
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => onShare(variation.audioDataUri, variation.description)}
          className="gap-2"
        >
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </CardFooter>
    </Card>
  );
};

export default SoundVariationCard;
