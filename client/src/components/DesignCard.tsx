import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Heart, ShoppingCart } from "lucide-react";
import { frontImages, type DesignId } from "@/assets/newDesignImages";
import { type TombstoneDesign } from "@shared/schema";
import { formatPrice } from "@/lib/pricing";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import type { CartItem } from "@/lib/cart-types";

interface DesignCardProps {
  design: TombstoneDesign;
  onSelectDesign: (id: string) => void;
  onOpenModal: (imageSrc: string, imageAlt: string) => void;
}

export function DesignCard({ design, onSelectDesign, onOpenModal }: DesignCardProps) {
  const { t } = useLanguage();
  const { addItem } = useCart();
  const { toast } = useToast();
  
  const designImage = frontImages[design.id as DesignId];
  const designName = t(`designs.${design.id}.name`) || design.name;
  const designDescription = t(`designs.${design.id}.description`) || design.description;
  
  const addToCart = () => {
    const cartItem: CartItem = {
      id: crypto.randomUUID(),
      designId: design.id,
      designName,
      customizations: {
        engravedName: false,
        engravedPillars: false,
        polishedBack: false,
        deliveryMethod: "factory-pickup",
      },
      memorialDetails: {
        deceasedName: "",
        birthDate: "",
        deathDate: "",
        inscription: "",
        baseblockText: "",
      },
      deliveryDetails: {
        deliveryMethod: "factory-pickup",
      },
      pricing: {
        basePrice: design.basePrice,
        engravedNamePrice: 0,
        engravedPillarsPrice: 0,
        polishedBackPrice: 0,
        deliveryPrice: 0,
        couponDiscount: 0,
        totalPrice: design.basePrice,
      },
      frontImageUrl: designImage,
      addedAt: Date.now(),
    };

    addItem(cartItem);
    
    toast({
      title: "Added to cart",
      description: `${designName} has been added to your cart.`,
    });
  };
  
  return (
    <Card 
      id={`design-${design.id}`}
      className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
      style={{ scrollSnapAlign: "start", minHeight: "520px" }}
      data-testid={`card-design-${design.id}`}
    >
      <AspectRatio ratio={3 / 4} className="bg-muted rounded-t-xl overflow-hidden">
        <div className="relative w-full h-full">
          <img 
            src={designImage}
            alt={`${designName} tombstone design`}
            className="w-full h-full object-contain cursor-pointer hover:opacity-90 transition-opacity"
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
      </AspectRatio>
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
        
        <div className="space-y-3 mt-auto">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm text-muted-foreground">Starting from</span>
              <div className="text-2xl font-bold text-primary" data-testid={`text-design-price-${design.id}`}>
                {formatPrice(design.basePrice)}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={() => onSelectDesign(design.id)}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground text-sm sm:text-base"
              data-testid={`button-customize-${design.id}`}
            >
              Select Design
            </Button>
            <Button 
              onClick={addToCart}
              variant="outline"
              className="flex-1 border-primary text-primary hover:bg-primary hover:text-primary-foreground text-sm sm:text-base"
              data-testid={`button-add-to-cart-${design.id}`}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              Add to Cart
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
