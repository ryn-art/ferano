import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { frontImages, type DesignId } from "@/assets/newDesignImages";
import { type TombstoneDesign } from "@shared/schema";
import { formatPrice } from "@/lib/pricing";
import { useLanguage } from "@/contexts/LanguageContext";

interface DesignCardProps {
  design: TombstoneDesign;
  onSelectDesign: (id: string) => void;
  onOpenModal: (imageSrc: string, imageAlt: string) => void;
}

export function DesignCard({ design, onSelectDesign, onOpenModal }: DesignCardProps) {
  const { t } = useLanguage();
  
  const designImage = frontImages[design.id as DesignId];
  const designName = t(`designs.${design.id}.name`) || design.name;
  const designDescription = t(`designs.${design.id}.description`) || design.description;
  
  const isNewDesign = design.id.startsWith('EL015') || design.id.startsWith('EL016') || 
                      design.id.startsWith('EL017') || design.id.startsWith('EL018') || 
                      design.id.startsWith('EL019') || design.id.startsWith('EL020') || 
                      design.id.startsWith('EL021') || design.id.startsWith('CH');
  
  return (
    <Card 
      id={`design-${design.id}`}
      className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
      style={{ scrollSnapAlign: "start", minHeight: "520px" }}
      data-testid={`card-design-${design.id}`}
    >
      <div className={`relative ${isNewDesign ? 'h-80 overflow-hidden flex items-center justify-center' : ''}`}>
        <img 
          src={designImage}
          alt={`${designName} tombstone design`}
          className={`w-full ${isNewDesign ? 'h-full object-contain' : 'h-auto object-contain'} bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity`}
          onClick={() => onOpenModal(designImage, `${designName} tombstone design`)}
          data-testid={`img-design-${design.id}`}
        />
        <Badge 
          className="absolute top-4 left-4 bg-primary text-primary-foreground"
          data-testid={`badge-design-code-${design.id}`}
        >
          {design.id}
        </Badge>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
          data-testid={`button-favorite-${design.id}`}
        >
          <Heart className="text-muted-foreground hover:text-primary" />
        </Button>
      </div>
      <CardContent className="p-6 flex flex-col h-full">
        <div className="flex-grow">
          <h3 className="text-xl font-semibold text-foreground mb-2" data-testid={`text-design-name-${design.id}`}>
            {designName}
          </h3>
          <p className="text-muted-foreground mb-4" data-testid={`text-design-description-${design.id}`}>
            {designDescription}
          </p>
          
          <div className="mb-4">
            <div className="space-y-1">
              {design.features && Array.isArray(design.features) && design.features.map((feature, index) => (
                <div key={index} className="text-xs text-muted-foreground leading-relaxed">• {feature}</div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-sm text-muted-foreground">Starting from</span>
            <div className="text-2xl font-bold text-primary" data-testid={`text-design-price-${design.id}`}>
              {formatPrice(design.basePrice)}
            </div>
          </div>
          <Button 
            onClick={() => onSelectDesign(design.id)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
            data-testid={`button-select-${design.id}`}
          >
            Select Design
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
