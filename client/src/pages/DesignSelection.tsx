import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ChevronLeft, ChevronRight, Heart, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { type TombstoneDesign } from "@shared/schema";
import { formatPrice } from "@/lib/pricing";
import { frontImages, type DesignId } from "@/assets/newDesignImages";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import type { CartItem } from "@/lib/cart-types";

export default function DesignSelection() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { t, language } = useLanguage();
  const { addItem } = useCart();
  const { toast } = useToast();

  const { data: designs = [], isLoading } = useQuery<TombstoneDesign[]>({
    queryKey: ["/api/designs"],
  });

  const filteredDesigns = selectedCategory === "all" 
    ? designs 
    : designs.filter(design => design.category === selectedCategory);

  const categories = [
    { id: "all", label: t('designSelection.categories.all') },
    { id: "modern", label: t('designSelection.categories.modern') },
    { id: "custom", label: t('designSelection.categories.custom') },
  ];

  const scrollDesigns = (direction: "left" | "right") => {
    const container = document.querySelector('.design-scroll');
    if (container) {
      const scrollAmount = 320;
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  const selectDesign = (designId: string) => {
    setLocation(`/customize/${designId}`);
  };

  const addToCart = (design: TombstoneDesign) => {
    const cartItem: CartItem = {
      id: crypto.randomUUID(),
      designId: design.id,
      designName: t(`designs.${design.id}.name`),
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
      frontImageUrl: frontImages[design.id as DesignId],
      addedAt: Date.now(),
    };

    addItem(cartItem);
    
    toast({
      title: "Added to cart",
      description: `${t(`designs.${design.id}.name`)} has been added to your cart.`,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('designSelection.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-granite-50 to-background py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground font-serif mb-6">
            {t('designSelection.heroTitle')} <span className="text-primary">{t('designSelection.heroTitleAccent')}</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            {t('designSelection.heroDescription')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={() => document.getElementById('designs')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-primary hover:bg-green-700 text-primary-foreground px-8 py-3"
              data-testid="button-view-designs"
            >
{t('designSelection.viewDesigns')}
            </Button>
            <Button 
              variant="outline" 
              className="border-border hover:bg-accent text-foreground px-8 py-3"
              data-testid="button-learn-more"
            >
{t('designSelection.learnMore')}
            </Button>
          </div>
        </div>
      </section>

      {/* Design Selection */}
      <section id="designs" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-foreground font-serif mb-4" data-testid="text-collection-title">
              {t('designSelection.collectionTitle')}
            </h3>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-6">
              {t('designSelection.collectionDescription')}
            </p>
            <div className="flex items-center justify-center gap-4 text-muted-foreground">
              <ChevronLeft size={24} className="text-primary" />
              <span className="text-lg font-medium">{t('designSelection.browseInstructions')}</span>
              <ChevronRight size={24} className="text-primary" />
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex bg-muted rounded-lg p-1">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "ghost"}
                  className={`px-6 py-2 rounded-md ${
                    selectedCategory === category.id 
                      ? "bg-primary text-primary-foreground" 
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setSelectedCategory(category.id)}
                  data-testid={`button-category-${category.id}`}
                >
                  {category.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Design Gallery */}
          <div className="relative px-20">
            <div 
              className="flex overflow-x-auto design-scroll pb-4 gap-6" 
              style={{ scrollSnapType: "x mandatory" }}
              data-testid="design-gallery"
              key={language}
            >
              {filteredDesigns.map((design) => (
                <Card 
                  key={design.id}
                  className="flex-shrink-0 w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                  style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                  data-testid={`card-design-${design.id}`}
                >
                  <div className="relative">
                    <img 
                      src={frontImages[design.id as DesignId]}
                      alt={`${design.name} tombstone design`}
                      className="w-full h-64 object-cover rounded-t-xl"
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
                      <h4 className="text-xl font-semibold text-foreground mb-2" data-testid={`text-design-name-${design.id}`}>
                        {t(`designs.${design.id}.name`)}
                      </h4>
                      <p className="text-muted-foreground mb-4" data-testid={`text-design-description-${design.id}`}>
                        {t(`designs.${design.id}.description`)}
                      </p>
                      
                      {/* Empty space to match Catalog features section */}
                      <div className="mb-4">
                        <div className="min-h-[2rem]"></div>
                      </div>
                    </div>
                    
                    <div className="space-y-3 mt-auto">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm text-muted-foreground">{t('designSelection.startingFrom')}</span>
                          <div className="text-2xl font-bold text-primary" data-testid={`text-design-price-${design.id}`}>
                            {formatPrice(design.basePrice)}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => selectDesign(design.id)}
                          className="flex-1 bg-primary hover:bg-green-700 text-primary-foreground"
                          data-testid={`button-customize-${design.id}`}
                        >
                          {t('designSelection.selectDesign')}
                        </Button>
                        <Button 
                          onClick={() => addToCart(design)}
                          variant="outline"
                          className="flex-1 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                          data-testid={`button-add-to-cart-${design.id}`}
                        >
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          Add to Cart
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Navigation Arrows - Prominent and Large */}
            <Button
              variant="default"
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-6 bg-primary hover:bg-green-700 text-primary-foreground shadow-2xl hover:shadow-3xl z-10 w-16 h-16 rounded-full border-4 border-white"
              onClick={() => scrollDesigns("left")}
              data-testid="button-scroll-left"
            >
              <ChevronLeft size={32} className="text-primary-foreground" />
            </Button>
            <Button
              variant="default"
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-6 bg-primary hover:bg-green-700 text-primary-foreground shadow-2xl hover:shadow-3xl z-10 w-16 h-16 rounded-full border-4 border-white"
              onClick={() => scrollDesigns("right")}
              data-testid="button-scroll-right"
            >
              <ChevronRight size={32} className="text-primary-foreground" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
