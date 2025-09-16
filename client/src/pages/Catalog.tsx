import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { type TombstoneDesign } from "@shared/schema";
import { formatPrice } from "@/lib/pricing";
import { designImages, type DesignId } from "@/assets/designImages";
import { ImageModal, useImageModal } from "@/components/ImageModal";

// Import customization images
import EngravedNameImage from '@assets/image_1758030741988.png';
import EngravedPillarsImage from '@assets/image_1758030809291.png';
import PolishedBackImage from '@assets/image_1758030839926.png';

export default function Catalog() {
  const [, setLocation] = useLocation();
  const { isOpen, imageSrc, imageAlt, openModal, closeModal } = useImageModal();

  const { data: designs = [], isLoading } = useQuery<TombstoneDesign[]>({
    queryKey: ["/api/designs"],
  });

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading designs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Premium Design Collection Hero */}
      <section className="bg-gradient-to-b from-granite-50 to-background py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground font-serif mb-6" data-testid="text-collection-title">
              Premium Design <span className="text-primary">Collection</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-6">
              Each design in our collection represents years of craftsmanship and attention to detail. 
              Browse our complete range of premium tombstone designs.
            </p>
            <div className="flex items-center justify-center gap-4 text-muted-foreground">
              <ChevronLeft size={24} className="text-primary" />
              <span className="text-lg font-medium">Use arrows to browse designs</span>
              <ChevronRight size={24} className="text-primary" />
            </div>
          </div>

          {/* Design Gallery */}
          <div className="relative px-20">
            <div 
              className="flex overflow-x-auto design-scroll pb-4 gap-6" 
              style={{ scrollSnapType: "x mandatory" }}
              data-testid="design-gallery"
            >
              {designs.map((design) => (
                <Card 
                  key={design.id}
                  className="flex-shrink-0 w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                  style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                  data-testid={`card-design-${design.id}`}
                >
                  <div className="relative">
                    <img 
                      src={designImages[design.imageUrl as DesignId]}
                      alt={`${design.name} tombstone design`}
                      className="w-full h-48 object-contain bg-granite-50 rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => openModal(designImages[design.imageUrl as DesignId], `${design.name} tombstone design`)}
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
                        {design.name}
                      </h3>
                      <p className="text-muted-foreground mb-4" data-testid={`text-design-description-${design.id}`}>
                        {design.description}
                      </p>
                      
                      {/* Design Features - Show All Features */}
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-1 min-h-[2rem]">
                          {design.features.map((feature, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {feature}
                            </Badge>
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
                        onClick={() => selectDesign(design.id)}
                        className="bg-primary hover:bg-green-700 text-primary-foreground px-6 py-2"
                        data-testid={`button-select-${design.id}`}
                      >
                        Select Design
                      </Button>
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

      {/* Upgrades & Customization */}
      <section className="py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-customization-title">
              Upgrades & Customization
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              You can add these customisation options at checkout after selecting your main design
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Engraved Name on Base */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4">
                  <img 
                    src={EngravedNameImage}
                    alt="Engraved name on base customization"
                    className="w-full h-48 object-contain bg-granite-50 rounded-lg mx-auto"
                    data-testid="img-engraved-name"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-engraved-name-title">
                  Engraved Name on Base
                </h3>
                <p className="font-semibold text-primary mb-3" data-testid="text-engraved-name-cost">
                  +R1,250
                </p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>• Engraved on the front of the base</p>
                  <p>• Choose between white, gold or silver</p>
                </div>
              </CardContent>
            </Card>

            {/* Engraved Pillars */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4">
                  <img 
                    src={EngravedPillarsImage}
                    alt="Engraved pillars customization"
                    className="w-full h-48 object-contain bg-granite-50 rounded-lg mx-auto"
                    data-testid="img-engraved-pillars"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-engraved-pillars-title">
                  Engraved Pillars
                </h3>
                <p className="font-semibold text-primary mb-3" data-testid="text-engraved-pillars-cost">
                  +R1,350
                </p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>• Gold / silver engraving on both side pillars</p>
                  <p>• Standard design</p>
                </div>
              </CardContent>
            </Card>

            {/* Polish Back and Sides */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4">
                  <img 
                    src={PolishedBackImage}
                    alt="Polished back and sides customization"
                    className="w-full h-48 object-contain bg-granite-50 rounded-lg mx-auto"
                    data-testid="img-polished-back"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-polished-back-title">
                  Polish Back and Sides
                </h3>
                <p className="font-semibold text-primary mb-3" data-testid="text-polished-back-cost">
                  +R1,750
                </p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>• Includes back and sides of head, pillars and base</p>
                </div>
              </CardContent>
            </Card>

            {/* Professional Installation */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4">
                  <div className="w-full h-48 bg-gradient-to-br from-primary/10 to-primary/20 rounded-lg mx-auto flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-primary-foreground text-2xl">🔧</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Professional Installation</p>
                    </div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-professional-installation-title">
                  Professional Installation
                </h3>
                <p className="font-semibold text-primary mb-3" data-testid="text-professional-installation-cost">
                  +R1,950
                </p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>• Professional installation by qualified technicians</p>
                  <p>• Available within 150km from JHB and 150km from Durban</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold font-serif mb-4" data-testid="text-cta-title">
            Need Help Choosing?
          </h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto opacity-90">
            Our compassionate design consultants are here to help you select the perfect memorial. 
            Contact us for personalized guidance through the selection process.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => setLocation('/contact')}
              className="bg-white text-primary hover:bg-gray-100 px-8 py-3"
              data-testid="button-get-help"
            >
              Get Expert Help
            </Button>
            <a href="tel:+27780955187" className="inline-block">
              <Button 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-primary px-8 py-3"
                data-testid="button-call-now"
              >
                Call: 078 095 5187
              </Button>
            </a>
          </div>
        </div>
      </section>

      <ImageModal
        src={imageSrc}
        alt={imageAlt}
        isOpen={isOpen}
        onClose={closeModal}
      />
    </div>
  );
}