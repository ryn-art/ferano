import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ChevronRight, ChevronLeft, Heart, Shield, Clock, Users, Award, CheckCircle, X, Palette, Truck, Wrench, UserCheck, CreditCard, Gem, Grid3x3, Edit, Package, Quote } from "lucide-react";
import { frontImages, type DesignId } from "@/assets/newDesignImages";
import { ImageModal, useImageModal } from "@/components/ImageModal";
import VideoModal from "@/components/VideoModal";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { type TombstoneDesign } from "@shared/schema";
import { formatPrice } from "@/lib/pricing";

// Import customisation images
import EngravedNameImage from '@assets/image_1758030741988.png';
import EngravedPillarsImage from '@assets/image_1758030809291.png';
import PolishedBackImage from '@assets/image_1758030839926.png';
import InstallationImage from '@assets/ChatGPT Image Sep 22, 2025, 03_21_32 PM_1758547348014.png';

export default function Homepage() {
  const [, setLocation] = useLocation();
  const { isOpen, imageSrc, imageAlt, openModal, closeModal } = useImageModal();
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const { t, language } = useLanguage();

  const { data: designs = [], isLoading } = useQuery<TombstoneDesign[]>({
    queryKey: ["/api/designs"],
  });

  const scrollDesigns = (direction: "left" | "right") => {
    const container = document.querySelector('.design-scroll');
    if (container) {
      // Responsive scroll amount based on screen size
      const isMobile = window.innerWidth < 640; // sm breakpoint
      const scrollAmount = isMobile ? 280 : 320; // Smaller scroll on mobile
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  const selectDesign = (designId: string) => {
    setLocation(`/customize/${designId}`);
    // Scroll to top of the destination page
    window.scrollTo(0, 0);
  };





  const services = [
    {
      icon: Gem,
      title: t('homepage.services.service1.title'),
      description: t('homepage.services.service1.description')
    },
    {
      icon: Palette,
      title: t('homepage.services.service6.title'),
      description: t('homepage.services.service6.description')
    },
    {
      icon: Truck,
      title: t('homepage.services.service2.title'),
      description: t('homepage.services.service2.description')
    },
    {
      icon: Wrench,
      title: t('homepage.services.service3.title'),
      description: t('homepage.services.service3.description')
    },
    {
      icon: UserCheck,
      title: t('homepage.services.service4.title'),
      description: t('homepage.services.service4.description')
    },
    {
      icon: CreditCard,
      title: t('homepage.services.service5.title'),
      description: t('homepage.services.service5.description')
    }
  ];

  const features = [
    "14 Premium Design Options",
    "Custom Engraving Services", 
    "Professional Installation",
    "Lifetime Warranty",
    "Free Design Consultation",
    "Nationwide Delivery"
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-muted py-6 md:py-20">
        <div className="container mx-auto px-2 md:px-4">
          <div className="text-center max-w-4xl mx-auto">
            {/* Trust Rating */}
            <div className="flex justify-center items-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-yellow-400 text-2xl">⭐</span>
              ))}
            </div>
            <p className="text-lg text-muted-foreground mb-6">
              {t('homepage.hero.subtitle')}
            </p>
            
            <h1 className="text-3xl md:text-5xl font-bold text-foreground font-serif mb-6">
              {t('homepage.hero.title')}
            </h1>
            <p className="text-base md:text-lg text-muted-foreground mb-6 max-w-3xl mx-auto leading-relaxed">
              {t('homepage.hero.description')}
            </p>
            
            {/* Call to Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                className="bg-primary hover:bg-green-700 text-primary-foreground w-full sm:w-auto px-6 py-3 md:px-10 md:py-4 text-lg font-semibold" 
                onClick={() => document.getElementById('select-design')?.scrollIntoView({ behavior: 'smooth' })}
                data-testid="button-start-order"
              >
                {t('homepage.hero.orderButton')}
              </Button>
              <Button 
                variant="outline" 
                className="border-border hover:bg-accent text-foreground w-full sm:w-auto px-6 py-3 md:px-10 md:py-4 text-lg font-semibold"
                onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                data-testid="button-learn-how"
              >
                {t('homepage.hero.viewDesigns')}
              </Button>
            </div>
          </div>
        </div>
      </section>
      {/* Select Your Memorial Design */}
      <section id="select-design" className="bg-background py-10 md:py-20">
        <div className="container mx-auto px-2 md:px-4">
          <div className="text-center mb-12">
            <h1 className="text-[36px] font-bold text-foreground font-serif mb-6" data-testid="text-collection-title">
              {t('homepage.hero.orderButton')}
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-6">{t('homepage.designSection.subtitle')}</p>
            <div className="flex items-center justify-center gap-4 text-muted-foreground">
              <ChevronLeft size={24} className="text-primary" />
              <span className="text-lg font-medium">{t('homepage.designSection.browseInstructions')}</span>
              <ChevronRight size={24} className="text-primary" />
            </div>
          </div>

          {/* Design Gallery */}
          <div className="relative px-4 sm:px-8 md:px-12 lg:px-20">
            <div 
              className="flex overflow-x-auto design-scroll pb-4 gap-3 sm:gap-4 md:gap-6" 
              style={{ scrollSnapType: "x mandatory" }}
              data-testid="design-gallery"
            >
              {/* English Design Cards */}
              {language === 'en' && (
                <>
                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL001"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL001}
                        alt="Classic Elegance tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL001, "Classic Elegance tombstone design")}
                        data-testid="img-design-EL001"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL001"
                      >
                        EL001
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL001"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL001">
                          Classic Elegance
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL001">
                          Timeless tribute with gentle floral backdrop.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Granite background</Badge>
                            <Badge variant="secondary" className="text-xs">Elegant gold-trimmed oval frame</Badge>
                            <Badge variant="secondary" className="text-xs">Delicate floral backdrop</Badge>
                            <Badge variant="secondary" className="text-xs">Perfect for classic preferences</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL001">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL001')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL001"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL002"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL002}
                        alt="African Legacy tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL002, "African Legacy tombstone design")}
                        data-testid="img-design-EL002"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL002"
                      >
                        EL002
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL002"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL002">
                          African Legacy
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL002">
                          Celebrating cultural heritage with vibrant symbolism
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Rich earth-tone sunset backdrop</Badge>
                            <Badge variant="secondary" className="text-xs">Traditional African tribal patterns</Badge>
                            <Badge variant="secondary" className="text-xs">Cultural motifs and symbols</Badge>
                            <Badge variant="secondary" className="text-xs">Contemporary interpretation</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL002">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL002')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL002"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL003"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL003}
                        alt="Mountain Majesty tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL003, "Mountain Majesty tombstone design")}
                        data-testid="img-design-EL003"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL003"
                      >
                        EL003
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL003"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL003">
                          Mountain Majesty
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL003">
                          Nature's grandeur in peaceful reflection.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Granite background</Badge>
                            <Badge variant="secondary" className="text-xs">Stunning mountain landscape backdrop</Badge>
                            <Badge variant="secondary" className="text-xs">Elegant arch-shaped frame</Badge>
                            <Badge variant="secondary" className="text-xs">Misty, atmospheric setting</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL003">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL003')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL003"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL004"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL004}
                        alt="Golden Blooms tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL004, "Golden Blooms tombstone design")}
                        data-testid="img-design-EL004"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL004"
                      >
                        EL004
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL004"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL004">
                          Golden Blooms
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL004">
                          Elegant floral grace with timeless beauty.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Granite background</Badge>
                            <Badge variant="secondary" className="text-xs">Pure white magnolia blooms</Badge>
                            <Badge variant="secondary" className="text-xs">Delicate gold leaf accents</Badge>
                            <Badge variant="secondary" className="text-xs">Soft, elegant composition</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL004">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL004')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL004"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {/* Afrikaans Design Cards */}
              {language === 'af' && (
                <>
                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL001"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL001}
                        alt="Klassieke Elegansie grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL001, "Klassieke Elegansie grafsteen ontwerp")}
                        data-testid="img-design-EL001"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL001"
                      >
                        EL001
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL001"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL001">
                          Klassieke Elegansie
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL001">
                          Tydlose huldeblyk met sagte blommeryk agtergrond.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Graniet agtergrond</Badge>
                            <Badge variant="secondary" className="text-xs">Elegante goud-versierde ovale raam</Badge>
                            <Badge variant="secondary" className="text-xs">Delikate blomme agtergrond</Badge>
                            <Badge variant="secondary" className="text-xs">Perfek vir klassieke voorkeure</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL001">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL001')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL001"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL002"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL002}
                        alt="Afrika Erfenis grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL002, "Afrika Erfenis grafsteen ontwerp")}
                        data-testid="img-design-EL002"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL002"
                      >
                        EL002
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL002"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL002">
                          Afrika Erfenis
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL002">
                          Viering van kulturele erfenis met lewendige simboliek
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Ryk aardtoon sonsondergang agtergrond</Badge>
                            <Badge variant="secondary" className="text-xs">Tradisionele Afrika stam patrone</Badge>
                            <Badge variant="secondary" className="text-xs">Kulturele motiefe en simbole</Badge>
                            <Badge variant="secondary" className="text-xs">Hedendaagse interpretasie</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL002">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL002')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL002"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL003"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL003}
                        alt="Berg Majesteit grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL003, "Berg Majesteit grafsteen ontwerp")}
                        data-testid="img-design-EL003"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL003"
                      >
                        EL003
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL003"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL003">
                          Berg Majesteit
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL003">
                          Natuur se grootsheid in vreedsame refleksie.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Graniet agtergrond</Badge>
                            <Badge variant="secondary" className="text-xs">Pragtige berg landskap agtergrond</Badge>
                            <Badge variant="secondary" className="text-xs">Elegante boog-vormige raam</Badge>
                            <Badge variant="secondary" className="text-xs">Mistige, atmosferiese omgewing</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL003">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL003')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL003"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL004"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL004}
                        alt="Goue Blomme grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL004, "Goue Blomme grafsteen ontwerp")}
                        data-testid="img-design-EL004"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL004"
                      >
                        EL004
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL004"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL004">
                          Goue Blomme
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL004">
                          Elegante blomme grasie met tydlose skoonheid.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Graniet agtergrond</Badge>
                            <Badge variant="secondary" className="text-xs">Suiwer wit magnolia blomme</Badge>
                            <Badge variant="secondary" className="text-xs">Delikate goudblaar aksente</Badge>
                            <Badge variant="secondary" className="text-xs">Sagte, elegante samestelling</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL004">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL004')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL004"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {/* isiZulu Design Cards */}
              {language === 'zu' && (
                <>
                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL001"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL001}
                        alt="Ubuhle Bendabuko tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL001, "Ubuhle Bendabuko tombstone design")}
                        data-testid="img-design-EL001"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL001"
                      >
                        EL001
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL001"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL001">
                          Ubuhle Bendabuko
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL001">
                          Ukukhumbula okungenamuntu ngezamabhongo.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Isizinda se-granite</Badge>
                            <Badge variant="secondary" className="text-xs">I-oval frame enhle enezimpahla zegolide</Badge>
                            <Badge variant="secondary" className="text-xs">Isizinda esinezimbali ezincane</Badge>
                            <Badge variant="secondary" className="text-xs">Okuhle kakhulu ezinkambisweni zendabuko</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL001">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL001')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL001"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL002"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL002}
                        alt="Ifa le-Afrika tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL002, "Ifa le-Afrika tombstone design")}
                        data-testid="img-design-EL002"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL002"
                      >
                        EL002
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL002"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL002">
                          Ifa le-Afrika
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL002">
                          Ukugubha amasiko ngezimpawu ezikhangayo
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Isizinda se-sunset esicebile</Badge>
                            <Badge variant="secondary" className="text-xs">Amaphethini esiko lase-Afrika</Badge>
                            <Badge variant="secondary" className="text-xs">Izimpawu zamasiko nezimpawu</Badge>
                            <Badge variant="secondary" className="text-xs">Ukutolikwa kwanamuhla kwendabuko</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL002">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL002')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL002"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL003"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL003}
                        alt="Ubukhosi Bentaba tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL003, "Ubukhosi Bentaba tombstone design")}
                        data-testid="img-design-EL003"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL003"
                      >
                        EL003
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL003"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL003">
                          Ubukhosi Bentaba
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL003">
                          Ubuhle bemvelo ekucabangeni okuthulile.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Isizinda se-granite</Badge>
                            <Badge variant="secondary" className="text-xs">Isizinda sentaba esihle kakhulu</Badge>
                            <Badge variant="secondary" className="text-xs">I-frame enhle eyindilinga</Badge>
                            <Badge variant="secondary" className="text-xs">Isimo esingenabo</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL003">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL003')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL003"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL004"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL004}
                        alt="Izimbali Zegolide tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL004, "Izimbali Zegolide tombstone design")}
                        data-testid="img-design-EL004"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL004"
                      >
                        EL004
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL004"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL004">
                          Izimbali Zegolide
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL004">
                          Ubuhle bezimbali obungenakulahleka.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Isizinda se-granite</Badge>
                            <Badge variant="secondary" className="text-xs">Izimbali ze-magnolia ezimhlophe</Badge>
                            <Badge variant="secondary" className="text-xs">Izimpawu zegolide ezincane</Badge>
                            <Badge variant="secondary" className="text-xs">Ukuhlanganiswa okuthambile nokuhle</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL004">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL004')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL004"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {/* isiXhosa Design Cards */}
              {language === 'xh' && (
                <>
                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL001"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL001}
                        alt="Ubuhle Bemveli tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL001, "Ubuhle Bemveli tombstone design")}
                        data-testid="img-design-EL001"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL001"
                      >
                        EL001
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL001"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL001">
                          Ubuhle Bemveli
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL001">
                          Ukutyhileka kwexesha ngabuntsundu.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Isizinda se-granite</Badge>
                            <Badge variant="secondary" className="text-xs">I-frame ye-oval ekhangayo enesigolide</Badge>
                            <Badge variant="secondary" className="text-xs">Isizinda esinezityalo ezincinci</Badge>
                            <Badge variant="secondary" className="text-xs">Elifanelekileyo kwizikhokelo zemveli</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL001">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL001')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL001"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL002"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL002}
                        alt="Ilifa le-Afrika tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL002, "Ilifa le-Afrika tombstone design")}
                        data-testid="img-design-EL002"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL002"
                      >
                        EL002
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL002"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL002">
                          Ilifa le-Afrika
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL002">
                          Ukubhiyozela amasiko ngeempawu ezibonakalayo
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Isizinda se-sunset esityebileyo</Badge>
                            <Badge variant="secondary" className="text-xs">Iipatheni zemveli ze-Afrika</Badge>
                            <Badge variant="secondary" className="text-xs">Iimpawu zamasiko kunye neempawu</Badge>
                            <Badge variant="secondary" className="text-xs">Ukutolikwa kwanamuhla kwemveli</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL002">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL002')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL002"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL003"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL003}
                        alt="Ubukhosi Bentaba tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL003, "Ubukhosi Bentaba tombstone design")}
                        data-testid="img-design-EL003"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL003"
                      >
                        EL003
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL003"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL003">
                          Ubukhosi Bentaba
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL003">
                          Ubukhulu bendalo ekucingeni okuthethe.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Isizinda se-granite</Badge>
                            <Badge variant="secondary" className="text-xs">Umboniso omangalisayo wentaba</Badge>
                            <Badge variant="secondary" className="text-xs">I-frame entle eyindilinga</Badge>
                            <Badge variant="secondary" className="text-xs">Imeko engenangingqi</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL003">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL003')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL003"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL004"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL004}
                        alt="Iintyatyambo Zegolide tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL004, "Iintyatyambo Zegolide tombstone design")}
                        data-testid="img-design-EL004"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL004"
                      >
                        EL004
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL004"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL004">
                          Iintyatyambo Zegolide
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL004">
                          Ubuhle beentyatyambo obungenakuphela.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <Badge variant="secondary" className="text-xs">Isizinda se-granite</Badge>
                            <Badge variant="secondary" className="text-xs">Iintyatyambo ze-magnolia ezimhlophe</Badge>
                            <Badge variant="secondary" className="text-xs">Izimpawu zegolide ezincinci</Badge>
                            <Badge variant="secondary" className="text-xs">Ukuxuba okuthambileyo nokuhle</Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL004">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL004')}
                          className="bg-primary hover:bg-green-700 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL004"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>

            {/* Navigation Arrows - Responsive and Prominent */}
            <Button
              variant="default"
              className="absolute left-1 sm:left-0 top-1/2 -translate-y-1/2 sm:-translate-x-6 bg-primary hover:bg-green-700 text-primary-foreground shadow-2xl hover:shadow-3xl z-10 w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 sm:border-4 border-white"
              onClick={() => scrollDesigns("left")}
              data-testid="button-scroll-left"
            >
              <ChevronLeft size={24} className="sm:w-8 sm:h-8 text-primary-foreground" />
            </Button>
            <Button
              variant="default"
              className="absolute right-1 sm:right-0 top-1/2 -translate-y-1/2 sm:translate-x-6 bg-primary hover:bg-green-700 text-primary-foreground shadow-2xl hover:shadow-3xl z-10 w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 sm:border-4 border-white"
              onClick={() => scrollDesigns("right")}
              data-testid="button-scroll-right"
            >
              <ChevronRight size={24} className="sm:w-8 sm:h-8 text-primary-foreground" />
            </Button>
          </div>
        </div>
      </section>
      {/* Customisation Options */}
      <section className="py-8 md:py-16 bg-muted">
        <div className="container mx-auto px-2 md:px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-customisation-title">{t('homepage.customisation.title')}</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {t('homepage.customisation.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {/* Engraved Name on Base */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4">
                  <img 
                    src={EngravedNameImage}
                    alt="Engraved name on base customisation"
                    className="w-full h-80 object-contain bg-white rounded-lg mx-auto"
                    data-testid="img-engraved-name"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-engraved-name-title">
                  {t('homepage.customisation.engravedName.title')}
                </h3>
                <p className="font-semibold text-primary mb-3" data-testid="text-engraved-name-cost">
                  +R1,250
                </p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>{t('homepage.customisation.engravedName.detail1')}</p>
                  <p>{t('homepage.customisation.engravedName.detail2')}</p>
                </div>
              </CardContent>
            </Card>

            {/* Engraved Pillars */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4">
                  <img 
                    src={EngravedPillarsImage}
                    alt="Engraved pillars customisation"
                    className="w-full h-80 object-contain bg-white rounded-lg mx-auto"
                    data-testid="img-engraved-pillars"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-engraved-pillars-title">
                  {t('homepage.customisation.engravedPillars.title')}
                </h3>
                <p className="font-semibold text-primary mb-3" data-testid="text-engraved-pillars-cost">
                  +R1,350
                </p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>{t('homepage.customisation.engravedPillars.detail1')}</p>
                  <p>{t('homepage.customisation.engravedPillars.detail2')}</p>
                </div>
              </CardContent>
            </Card>

            {/* Polish Back and Sides */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4">
                  <img 
                    src={PolishedBackImage}
                    alt="Polished back and sides customisation"
                    className="w-full h-80 object-contain bg-white rounded-lg mx-auto"
                    data-testid="img-polished-back"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-polished-back-title">
                  {t('homepage.customisation.polishedBack.title')}
                </h3>
                <p className="font-semibold text-primary mb-3" data-testid="text-polished-back-cost">
                  +R1,750
                </p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>{t('homepage.customisation.polishedBack.detail1')}</p>
                </div>
              </CardContent>
            </Card>

            {/* Professional Installation */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4">
                  <img 
                    src={InstallationImage}
                    alt="Professional memorial installation service"
                    className="w-full h-80 object-contain bg-white rounded-lg mx-auto"
                    data-testid="img-professional-installation"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-professional-installation-title">
                  {t('homepage.customisation.installation.title')}
                </h3>
                <p className="font-semibold text-primary mb-3" data-testid="text-professional-installation-cost">
                  +R1,950
                </p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>{t('homepage.customisation.installation.detail1')}</p>
                  <p>{t('homepage.customisation.installation.detail2')}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      {/* Problem & Solution Section */}
      <section className="py-6 md:py-16 bg-background">
        <div className="container mx-auto px-2 md:px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-problem-solution-title">
              {t('homepage.problemSolution.title')}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {t('homepage.problemSolution.subtitle')}
            </p>
          </div>
          
          {/* Problems vs Solutions Image (All screen sizes) */}
          <div className="flex justify-center">
            <div className="max-w-4xl mx-auto">
              <img 
                src={t('images.problemsSolutions')} 
                alt="Problems vs Solutions comparison: Problems include cash payouts getting spent elsewhere, overwhelming organization during grief, months-long traditional processes, and installation worries. Solutions include turning payouts into ready tombstones, quick online ordering, 7-10 day delivery, and simple installation guides."
                className="w-full h-auto rounded-lg shadow-lg"
                loading="lazy"
                decoding="async"
                sizes="100vw"
                data-testid="img-problems-solutions"
              />
            </div>
          </div>
        </div>
      </section>
      {/* Built to Make It Easy Section */}
      <section id="services" className="py-6 md:py-16 bg-muted">
        <div className="container mx-auto px-2 md:px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-services-title">
              {t('homepage.services.title')}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {t('homepage.services.subtitle')}
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card key={index} className="text-center group hover:shadow-lg transition-shadow" data-testid={`card-service-${index}`}>
                <CardContent className="p-6">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                    <service.icon className="text-primary" size={32} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{service.title}</h3>
                  <p className="text-muted-foreground">{service.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      {/* How It Works Section */}
      <section id="how-it-works" className="py-6 md:py-16 bg-background">
        <div className="container mx-auto px-2 md:px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-how-it-works-title">
              {t('homepage.howItWorks.title')}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <div className="text-center" data-testid="step-1">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Grid3x3 className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">{t('homepage.howItWorks.step1.title')}</h3>
              <p className="text-muted-foreground">{t('homepage.howItWorks.step1.description')}</p>
            </div>
            
            <div className="text-center" data-testid="step-2">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Palette className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">{t('homepage.howItWorks.step2.title')}</h3>
              <p className="text-muted-foreground">{t('homepage.howItWorks.step2.description')}</p>
            </div>
            
            <div className="text-center" data-testid="step-3">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Edit className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">{t('homepage.howItWorks.step3.title')}</h3>
              <p className="text-muted-foreground">{t('homepage.howItWorks.step3.description')}</p>
            </div>
            
            <div className="text-center" data-testid="step-4">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Receive & Install</h3>
              <p className="text-muted-foreground">Delivered in 7–10 days with full instructions (DIY or professional installation option).</p>
            </div>
          </div>
          
          {/* Select Your Design Button */}
          <div className="text-center mt-12">
            <Button 
              className="bg-primary hover:bg-green-700 text-primary-foreground px-8 py-3 text-lg font-semibold" 
              onClick={() => document.getElementById('select-design')?.scrollIntoView({ behavior: 'smooth' })}
              data-testid="button-select-design-how-it-works"
            >
              {t('homepage.howItWorks.selectDesignButton')}
            </Button>
          </div>
        </div>
      </section>
      {/* Testimonials and Case Studies Section */}
      <section className="py-6 md:py-16 bg-muted">
        <div className="container mx-auto px-2 md:px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-testimonials-title">{t('homepage.testimonials.title')}</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="p-6 text-center" data-testid="testimonial-1">
              <CardContent className="p-0">
                <Quote className="text-primary mx-auto mb-4" size={32} />
                <p className="text-muted-foreground mb-4 italic">
                  "{t('homepage.testimonials.testimonial1.text')}"
                </p>
                <p className="text-foreground font-semibold">— {t('homepage.testimonials.testimonial1.author')}</p>
              </CardContent>
            </Card>
            
            <Card className="p-6 text-center" data-testid="testimonial-2">
              <CardContent className="p-0">
                <Quote className="text-primary mx-auto mb-4" size={32} />
                <p className="text-muted-foreground mb-4 italic">
                  "{t('homepage.testimonials.testimonial2.text')}"
                </p>
                <p className="text-foreground font-semibold">— {t('homepage.testimonials.testimonial2.author')}</p>
              </CardContent>
            </Card>
            
            <Card className="p-6 text-center" data-testid="testimonial-3">
              <CardContent className="p-0">
                <Quote className="text-primary mx-auto mb-4" size={32} />
                <p className="text-muted-foreground mb-4 italic">
                  "{t('homepage.testimonials.testimonial3.text')}"
                </p>
                <p className="text-foreground font-semibold">— {t('homepage.testimonials.testimonial3.author')}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      {/* FAQ Section */}
      <section className="py-6 md:py-16 bg-background">
        <div className="container mx-auto px-2 md:px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-faq-title">
              {t('homepage.faq.title')}
            </h2>
          </div>
          
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="w-full" data-testid="faq-accordion">
              <AccordionItem value="granite" data-testid="faq-granite">
                <AccordionTrigger className="text-left">{t('homepage.faq.granite.question')}</AccordionTrigger>
                <AccordionContent>
                  {t('homepage.faq.granite.answer')}
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="delivery" data-testid="faq-delivery">
                <AccordionTrigger className="text-left">{t('homepage.faq.delivery.question')}</AccordionTrigger>
                <AccordionContent>
                  {t('homepage.faq.delivery.answer')}
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="installation" data-testid="faq-installation">
                <AccordionTrigger className="text-left">{t('homepage.faq.installation.question')}</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3">
                    <p>{t('homepage.faq.installation.answer')}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsVideoModalOpen(true)}
                      className="text-blue-600 border-blue-600 hover:bg-blue-50"
                      data-testid="button-installation-video"
                    >
                      🎬 {t('homepage.faq.installation.videoLink')}
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="customisation" data-testid="faq-customisation">
                <AccordionTrigger className="text-left">{t('homepage.faq.customisation.question')}</AccordionTrigger>
                <AccordionContent>
                  {t('homepage.faq.customisation.answer')}
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="policy" data-testid="faq-policy">
                <AccordionTrigger className="text-left">{t('homepage.faq.policy.question')}</AccordionTrigger>
                <AccordionContent>
                  {t('homepage.faq.policy.answer')}
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="delivery-area" data-testid="faq-delivery-area">
                <AccordionTrigger className="text-left">{t('homepage.faq.deliveryArea.question')}</AccordionTrigger>
                <AccordionContent>
                  {t('homepage.faq.deliveryArea.answer')}
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="professional-install" data-testid="faq-professional-install">
                <AccordionTrigger className="text-left">{t('homepage.faq.professionalInstall.question')}</AccordionTrigger>
                <AccordionContent>
                  {t('homepage.faq.professionalInstall.answer')}
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="installation-areas" data-testid="faq-installation-areas">
                <AccordionTrigger className="text-left">{t('homepage.faq.installationAreas.question')}</AccordionTrigger>
                <AccordionContent>
                  {t('homepage.faq.installationAreas.answer')}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>
      {/* Call to Action */}
      <section className="py-6 md:py-20 bg-gradient-to-r from-granite-800 to-granite-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold font-serif mb-8" data-testid="text-cta-title">
            {t('homepage.cta.title')}
          </h2>
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-8">
            <Button 
              className="bg-primary hover:bg-green-700 text-primary-foreground w-full sm:w-auto px-6 py-3 md:px-10 md:py-4 text-lg font-semibold" 
              onClick={() => document.getElementById('select-design')?.scrollIntoView({ behavior: 'smooth' })}
              data-testid="button-start-order"
            >
{t('homepage.cta.button')}
              <ChevronRight className="ml-2" size={20} />
            </Button>
          </div>
          <p className="text-granite-200 text-lg max-w-xl mx-auto">
            {t('homepage.cta.contact')}
          </p>
        </div>
      </section>
      <ImageModal
        src={imageSrc}
        alt={imageAlt}
        isOpen={isOpen}
        onClose={closeModal}
      />
      <VideoModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        title={t('homepage.faq.installation.videoLink')}
      />
    </div>
  );
}