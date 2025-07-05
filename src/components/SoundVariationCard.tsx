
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
  currentLanguage?: 'en' | 'ar';
}

const SoundVariationCard: React.FC<SoundVariationCardProps> = ({ variation, onToggleFavorite, onShare, currentLanguage = 'en' }) => {
  const descriptionText = variation.description || (currentLanguage === 'ar' ? "تنوع الصوت" : "Sound Variation");

  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-primary/20 transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="text-lg text-primary truncate" dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}>
            {descriptionText}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <AudioPlayer 
            audioUrl={variation.audioDataUri} 
            showDownload 
            fileName={`variation-${variation.id.substring(0,5)}.wav`}
            currentLanguage={currentLanguage}
        />
      </CardContent>
      <CardFooter className="flex justify-between items-center gap-2" dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => onToggleFavorite(variation.id)}
          aria-label={variation.isFavorite ? (currentLanguage === 'ar' ? "إلغاء التفضيل" : "Unfavorite") : (currentLanguage === 'ar' ? "تفضيل" : "Favorite")}
        >
          <Star className={`h-5 w-5 transition-colors ${variation.isFavorite ? "fill-accent text-accent" : "text-muted-foreground hover:text-accent"}`} />
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => onShare(variation.audioDataUri, descriptionText)}
          className="gap-2"
        >
          <Share2 className="h-4 w-4" />
          {currentLanguage === 'ar' ? "مشاركة" : "Share"}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default SoundVariationCard;
