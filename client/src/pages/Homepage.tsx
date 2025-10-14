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
                className="bg-primary hover:bg-primary/90 text-primary-foreground w-full sm:w-auto px-6 py-3 md:px-10 md:py-4 text-lg font-semibold" 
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
                            <span className="text-xs font-semibold">• Granite background</span>
                            <span className="text-xs font-semibold">• Elegant gold-trimmed oval frame</span>
                            <span className="text-xs font-semibold">• Delicate floral backdrop</span>
                            <span className="text-xs font-semibold">• Perfect for classic preferences</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                            <span className="text-xs font-semibold">• Rich earth-tone sunset backdrop</span>
                            <span className="text-xs font-semibold">• Traditional African tribal patterns</span>
                            <span className="text-xs font-semibold">• Cultural motifs and symbols</span>
                            <span className="text-xs font-semibold">• Contemporary interpretation</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                            <span className="text-xs font-semibold">• Granite background</span>
                            <span className="text-xs font-semibold">• Stunning mountain landscape backdrop</span>
                            <span className="text-xs font-semibold">• Elegant arch-shaped frame</span>
                            <span className="text-xs font-semibold">• Misty, atmospheric setting</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                            <span className="text-xs font-semibold">• Granite background</span>
                            <span className="text-xs font-semibold">• Pure white magnolia blooms</span>
                            <span className="text-xs font-semibold">• Delicate gold leaf accents</span>
                            <span className="text-xs font-semibold">• Soft, elegant composition</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL004"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL005"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL005}
                        alt="Heavenly Simplicity tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL005, "Heavenly Simplicity tombstone design")}
                        data-testid="img-design-EL005"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL005"
                      >
                        EL005
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL005"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL005">
                          Heavenly Simplicity
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL005">
                          Modern grace with celestial charm.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Granite & gentle cloud background</span>
                            <span className="text-xs font-semibold">• Contemporary minimalist design</span>
                            <span className="text-xs font-semibold">• Soft, peaceful atmosphere</span>
                            <span className="text-xs font-semibold">• Perfect balance of simplicity and elegance</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL005">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL005')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL005"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL006"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL006}
                        alt="Royal Blooms tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL006, "Royal Blooms tombstone design")}
                        data-testid="img-design-EL006"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL006"
                      >
                        EL006
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL006"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL006">
                          Royal Blooms
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL006">
                          Majestic florals in soft purple hues.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Granite & purple and pink roses</span>
                            <span className="text-xs font-semibold">• Elegant taupe accent panel</span>
                            <span className="text-xs font-semibold">• Modern circular frame design</span>
                            <span className="text-xs font-semibold">• Contemporary romantic styling</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL006">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL006')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL006"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL007"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL007}
                        alt="Starlet Garden tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL007, "Starlet Garden tombstone design")}
                        data-testid="img-design-EL007"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL007"
                      >
                        EL007
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL007"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL007">
                          Starlet Garden
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL007">
                          Modern botanical elegance with celestial charm.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Granite background</span>
                            <span className="text-xs font-semibold">• Fresh eucalyptus and white roses</span>
                            <span className="text-xs font-semibold">• Triple rose gold circular frames</span>
                            <span className="text-xs font-semibold">• Delicate starry background</span>
                            <span className="text-xs font-semibold">• Contemporary botanical styling</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL007">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL007')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL007"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL008"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL008}
                        alt="Geometric Bloom tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL008, "Geometric Bloom tombstone design")}
                        data-testid="img-design-EL008"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL008"
                      >
                        EL008
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL008"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL008">
                          Geometric Bloom
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL008">
                          Contemporary florals with artistic flair.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Granite background</span>
                            <span className="text-xs font-semibold">• Vibrant blue anemone flowers</span>
                            <span className="text-xs font-semibold">• Pristine white magnolias</span>
                            <span className="text-xs font-semibold">• Modern geometric pentagon frame</span>
                            <span className="text-xs font-semibold">• Gold splatter artistic accent</span>
                            <span className="text-xs font-semibold">• Fresh green foliage details</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL008">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL008')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL008"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL009"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL009}
                        alt="Cathedral Grace tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL009, "Cathedral Grace tombstone design")}
                        data-testid="img-design-EL009"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL009"
                      >
                        EL009
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL009"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL009">
                          Cathedral Grace
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL009">
                          Architectural elegance with sacred symmetry.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Granite background</span>
                            <span className="text-xs font-semibold">• Classic gold architectural arches</span>
                            <span className="text-xs font-semibold">• Diamond accent details</span>
                            <span className="text-xs font-semibold">• Geometric line work</span>
                            <span className="text-xs font-semibold">• Timeless cathedral-inspired design</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL009">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL009')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL009"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL010"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL010}
                        alt="Peace Dove tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL010, "Peace Dove tombstone design")}
                        data-testid="img-design-EL010"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL010"
                      >
                        EL010
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL010"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL010">
                          Peace Dove
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL010">
                          Grace and serenity in golden artistry.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Granite background</span>
                            <span className="text-xs font-semibold">• Elegant gold dove with olive branch</span>
                            <span className="text-xs font-semibold">• Ornate border elements</span>
                            <span className="text-xs font-semibold">• Classic yet contemporary styling</span>
                            <span className="text-xs font-semibold">⭐ Engraved directly on granite (gold/silver)</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL010">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL010')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL010"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL011"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL011}
                        alt="Sacred Hands tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL011, "Sacred Hands tombstone design")}
                        data-testid="img-design-EL011"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL011"
                      >
                        EL011
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL011"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL011">
                          Sacred Hands
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL011">
                          A symbol of faith and divine protection.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Granite background</span>
                            <span className="text-xs font-semibold">• Gold embossed hands embracing/holding a cross</span>
                            <span className="text-xs font-semibold">• Symbolic spiritual protection design</span>
                            <span className="text-xs font-semibold">• Geometric border detail at base</span>
                            <span className="text-xs font-semibold">⭐ Engraved directly on granite (gold/silver)</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL011">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL011')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL011"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL012"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL012}
                        alt="Classic Scrolls tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL012, "Classic Scrolls tombstone design")}
                        data-testid="img-design-EL012"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL012"
                      >
                        EL012
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL012"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL012">
                          Classic Scrolls
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL012">
                          Timeless elegance with ornate detailing.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Granite background</span>
                            <span className="text-xs font-semibold">• Sophisticated gold scrollwork design</span>
                            <span className="text-xs font-semibold">• Perfectly balanced side flourishes</span>
                            <span className="text-xs font-semibold">• Intricate decorative elements</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL012">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL012')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL012"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL013"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL013}
                        alt="African Sunset tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL013, "African Sunset tombstone design")}
                        data-testid="img-design-EL013"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL013"
                      >
                        EL013
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL013"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL013">
                          African Sunset
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL013">
                          Where memories meet the setting sun.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• African sunset landscape design</span>
                            <span className="text-xs font-semibold">• Traditional geometric pattern frame</span>
                            <span className="text-xs font-semibold">• Perfect blend of culture and elegance</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL013">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL013')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL013"
                        >
                          Select Design
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL014"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL014}
                        alt="Garden of Memory tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL014, "Garden of Memory tombstone design")}
                        data-testid="img-design-EL014"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL014"
                      >
                        EL014
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL014"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL014">
                          Garden of Memory
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL014">
                          Elegant florals with timeless beauty.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• White magnolia and leaf arrangement</span>
                            <span className="text-xs font-semibold">• Fresh green foliage accents</span>
                            <span className="text-xs font-semibold">• Classic yet contemporary styling</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Starting from</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL014">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL014')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL014"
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
                          Classic Elegance
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL001">
                          Tydlose huldeblyk met sagte blommeryk agtergrond.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet agtergrond</span>
                            <span className="text-xs font-semibold">• Elegante goud-versierde ovale raam</span>
                            <span className="text-xs font-semibold">• Delikate blomme agtergrond</span>
                            <span className="text-xs font-semibold">• Perfek vir klassieke voorkeure</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                          African Legacy
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL002">
                          Viering van kulturele erfenis met lewendige simboliek
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Ryk aardtoon sonsondergang agtergrond</span>
                            <span className="text-xs font-semibold">• Tradisionele Afrika stam patrone</span>
                            <span className="text-xs font-semibold">• Kulturele motiefe en simbole</span>
                            <span className="text-xs font-semibold">• Hedendaagse interpretasie</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                          Mountain Majesty
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL003">
                          Natuur se grootsheid in vreedsame refleksie.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet agtergrond</span>
                            <span className="text-xs font-semibold">• Pragtige berg landskap agtergrond</span>
                            <span className="text-xs font-semibold">• Elegante boog-vormige raam</span>
                            <span className="text-xs font-semibold">• Mistige, atmosferiese omgewing</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                          Golden Blooms
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL004">
                          Elegante blomme grasie met tydlose skoonheid.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet agtergrond</span>
                            <span className="text-xs font-semibold">• Suiwer wit magnolia blomme</span>
                            <span className="text-xs font-semibold">• Delikate goudblaar aksente</span>
                            <span className="text-xs font-semibold">• Sagte, elegante samestelling</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL004"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL005"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL005}
                        alt="Hemelse Eenvoud grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL005, "Hemelse Eenvoud grafsteen ontwerp")}
                        data-testid="img-design-EL005"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL005"
                      >
                        EL005
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL005"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL005">
                          Heavenly Simplicity
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL005">
                          Moderne grasie met hemelse bekoring.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet & sagte wolke agtergrond</span>
                            <span className="text-xs font-semibold">• Kontemporêre minimalistiese ontwerp</span>
                            <span className="text-xs font-semibold">• Sagte, vreedsame atmosfeer</span>
                            <span className="text-xs font-semibold">• Perfekte balans van eenvoud en elegansie</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL005">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL005')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL005"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL006"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL006}
                        alt="Koninklike Blomme grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL006, "Koninklike Blomme grafsteen ontwerp")}
                        data-testid="img-design-EL006"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL006"
                      >
                        EL006
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL006"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL006">
                          Royal Blooms
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL006">
                          Majestueuse blomme in sagte pers tinten.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet & pers en pienk rose</span>
                            <span className="text-xs font-semibold">• Elegante taupe aksent paneel</span>
                            <span className="text-xs font-semibold">• Moderne sirkel raam ontwerp</span>
                            <span className="text-xs font-semibold">• Kontemporêre romantiese styl</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL006">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL006')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL006"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL007"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL007}
                        alt="Sterretjie Tuin grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL007, "Sterretjie Tuin grafsteen ontwerp")}
                        data-testid="img-design-EL007"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL007"
                      >
                        EL007
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL007"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL007">
                          Starlet Garden
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL007">
                          Moderne botaniese elegansie met hemelse bekoring.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet agtergrond</span>
                            <span className="text-xs font-semibold">• Vars eukaliptus en wit rose</span>
                            <span className="text-xs font-semibold">• Driedubbele roosgoud sirkel rame</span>
                            <span className="text-xs font-semibold">• Delikate sterrige agtergrond</span>
                            <span className="text-xs font-semibold">• Kontemporêre botaniese styl</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL007">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL007')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL007"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL008"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL008}
                        alt="Geometriese Bloeisel grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL008, "Geometriese Bloeisel grafsteen ontwerp")}
                        data-testid="img-design-EL008"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL008"
                      >
                        EL008
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL008"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL008">
                          Geometric Bloom
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL008">
                          Kontemporêre blomme met artistieke flair.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet agtergrond</span>
                            <span className="text-xs font-semibold">• Lewendige blou anemoon blomme</span>
                            <span className="text-xs font-semibold">• Ongerepte wit magnolias</span>
                            <span className="text-xs font-semibold">• Moderne geometriese vyfhoek raam</span>
                            <span className="text-xs font-semibold">• Goud spat artistieke aksent</span>
                            <span className="text-xs font-semibold">• Vars groen blare besonderhede</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL008">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL008')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL008"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL009"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL009}
                        alt="Katedraal Grasie grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL009, "Katedraal Grasie grafsteen ontwerp")}
                        data-testid="img-design-EL009"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL009"
                      >
                        EL009
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL009"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL009">
                          Cathedral Grace
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL009">
                          Argitektoniese elegansie met heilige simmetrie.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet agtergrond</span>
                            <span className="text-xs font-semibold">• Klassieke goud argitektoniese boë</span>
                            <span className="text-xs font-semibold">• Diamant aksent besonderhede</span>
                            <span className="text-xs font-semibold">• Geometriese lynwerk</span>
                            <span className="text-xs font-semibold">• Tydlose katedraal-geïnspireerde ontwerp</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL009">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL009')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL009"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL010"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL010}
                        alt="Vredesduif grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL010, "Vredesduif grafsteen ontwerp")}
                        data-testid="img-design-EL010"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL010"
                      >
                        EL010
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL010"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL010">
                          Peace Dove
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL010">
                          Grasie en sereniteit in goue kunsstigheid.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet agtergrond</span>
                            <span className="text-xs font-semibold">• Elegante goud duif met olyftak</span>
                            <span className="text-xs font-semibold">• Ornate grens elemente</span>
                            <span className="text-xs font-semibold">• Klassieke maar kontemporêre styl</span>
                            <span className="text-xs font-semibold">⭐ Gegraveer direk op graniet (goud/silwer)</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL010">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL010')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL010"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL011"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL011}
                        alt="Heilige Hande grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL011, "Heilige Hande grafsteen ontwerp")}
                        data-testid="img-design-EL011"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL011"
                      >
                        EL011
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL011"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL011">
                          Sacred Hands
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL011">
                          'n Simbool van geloof en goddelike beskerming.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet agtergrond</span>
                            <span className="text-xs font-semibold">• Goud verhewe hande wat 'n kruis omhels</span>
                            <span className="text-xs font-semibold">• Simboliese geestelike beskerming ontwerp</span>
                            <span className="text-xs font-semibold">• Geometriese grens detail aan basis</span>
                            <span className="text-xs font-semibold">⭐ Gegraveer direk op graniet (goud/silwer)</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL011">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL011')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL011"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL012"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL012}
                        alt="Klassieke Rolle grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL012, "Klassieke Rolle grafsteen ontwerp")}
                        data-testid="img-design-EL012"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL012"
                      >
                        EL012
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL012"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL012">
                          Classic Scrolls
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL012">
                          Tydlose elegansie met ornate detaillering.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Graniet agtergrond</span>
                            <span className="text-xs font-semibold">• Gesofistikeerde goud rolwerk ontwerp</span>
                            <span className="text-xs font-semibold">• Perfek gebalanseerde sy florishes</span>
                            <span className="text-xs font-semibold">• Ingewikkelde dekoratiewe elemente</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL012">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL012')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL012"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL013"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL013}
                        alt="Afrika Sonsondergang grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL013, "Afrika Sonsondergang grafsteen ontwerp")}
                        data-testid="img-design-EL013"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL013"
                      >
                        EL013
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL013"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL013">
                          African Sunset
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL013">
                          Waar herinneringe die sonsondergang ontmoet.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Afrika sonsondergang landskap ontwerp</span>
                            <span className="text-xs font-semibold">• Tradisionele geometriese patroon raam</span>
                            <span className="text-xs font-semibold">• Perfekte mengsel van kultuur en elegansie</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL013">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL013')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL013"
                        >
                          Kies Ontwerp
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL014"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL014}
                        alt="Tuin van Herinnering grafsteen ontwerp"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL014, "Tuin van Herinnering grafsteen ontwerp")}
                        data-testid="img-design-EL014"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL014"
                      >
                        EL014
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL014"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL014">
                          Garden of Memory
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL014">
                          Elegante blomme met tydlose skoonheid.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Wit magnolia en blaar reëling</span>
                            <span className="text-xs font-semibold">• Vars groen blare aksente</span>
                            <span className="text-xs font-semibold">• Klassieke maar kontemporêre styl</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Vanaf</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL014">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL014')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL014"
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
                          Ukukhumbula okungenamuntu ngezamabhongo.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• I-oval frame enhle enezimpahla zegolide</span>
                            <span className="text-xs font-semibold">• Isizinda esinezimbali ezincane</span>
                            <span className="text-xs font-semibold">• Okuhle kakhulu ezinkambisweni zendabuko</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                          Ukugubha amasiko ngezimpawu ezikhangayo
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-sunset esicebile</span>
                            <span className="text-xs font-semibold">• Amaphethini esiko lase-Afrika</span>
                            <span className="text-xs font-semibold">• Izimpawu zamasiko nezimpawu</span>
                            <span className="text-xs font-semibold">• Ukutolikwa kwanamuhla kwendabuko</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                          Ubuhle bemvelo ekucabangeni okuthulile.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Isizinda sentaba esihle kakhulu</span>
                            <span className="text-xs font-semibold">• I-frame enhle eyindilinga</span>
                            <span className="text-xs font-semibold">• Isimo esingenabo</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                          Ubuhle bezimbali obungenakulahleka.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Izimbali ze-magnolia ezimhlophe</span>
                            <span className="text-xs font-semibold">• Izimpawu zegolide ezincane</span>
                            <span className="text-xs font-semibold">• Ukuhlanganiswa okuthambile nokuhle</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL004"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL005"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL005}
                        alt="Heavenly Simplicity tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL005, "Heavenly Simplicity tombstone design")}
                        data-testid="img-design-EL005"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL005"
                      >
                        EL005
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL005"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL005">
                          Heavenly Simplicity
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL005">
                          Ubuhle besimanje obunemvelo yezulu.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• I-granite & isizinda samafu athambile</span>
                            <span className="text-xs font-semibold">• Umklamo wamanje ophansi</span>
                            <span className="text-xs font-semibold">• Umoya othambile noxolo</span>
                            <span className="text-xs font-semibold">• Ukulinganisela okuhle phakathi kobulula nobuhle</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL005">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL005')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL005"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL006"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL006}
                        alt="Royal Blooms tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL006, "Royal Blooms tombstone design")}
                        data-testid="img-design-EL006"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL006"
                      >
                        EL006
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL006"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL006">
                          Royal Blooms
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL006">
                          Izimbali zobukhosi ngemibala ethambile yensomi.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• I-granite & ama-roses ansomi nabomvu</span>
                            <span className="text-xs font-semibold">• Iphaneli elikhangayo le-taupe</span>
                            <span className="text-xs font-semibold">• Umklamo wesakhiwo sesiyingi wamanje</span>
                            <span className="text-xs font-semibold">• Isitayela sothando lwamanje</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL006">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL006')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL006"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL007"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL007}
                        alt="Starlet Garden tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL007, "Starlet Garden tombstone design")}
                        data-testid="img-design-EL007"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL007"
                      >
                        EL007
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL007"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL007">
                          Starlet Garden
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL007">
                          Ubuhle bezitshalo zamanje obunokhozi lwezulu.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• I-eucalyptus entsha nama-roses amhlophe</span>
                            <span className="text-xs font-semibold">• Ama-frame amathathu egolide le-rose</span>
                            <span className="text-xs font-semibold">• Isizinda esincane sezinkanyezi</span>
                            <span className="text-xs font-semibold">• Isitayela sezitshalo zamanje</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL007">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL007')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL007"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL008"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL008}
                        alt="Geometric Bloom tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL008, "Geometric Bloom tombstone design")}
                        data-testid="img-design-EL008"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL008"
                      >
                        EL008
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL008"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL008">
                          Geometric Bloom
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL008">
                          Izimbali zamanje ezinobuchwepheshe bobuciko.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Izimbali ze-anemone eziluhlaza okwesibhakabhaka</span>
                            <span className="text-xs font-semibold">• Ama-magnolias amhlophe ahlanzekile</span>
                            <span className="text-xs font-semibold">• I-frame ye-pentagon yejiyometri yamanje</span>
                            <span className="text-xs font-semibold">• I-accent yobuciko begolide</span>
                            <span className="text-xs font-semibold">• Imininingwane yamagqabi aluhlaza</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL008">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL008')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL008"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL009"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL009}
                        alt="Cathedral Grace tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL009, "Cathedral Grace tombstone design")}
                        data-testid="img-design-EL009"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL009"
                      >
                        EL009
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL009"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL009">
                          Cathedral Grace
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL009">
                          Ubuhle bokwakha obunokulinga ongcwele.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Ama-arches egolide endulo</span>
                            <span className="text-xs font-semibold">• Imininingwane ye-accent yedayimane</span>
                            <span className="text-xs font-semibold">• Umsebenzi womugqa wejiyometri</span>
                            <span className="text-xs font-semibold">• Umklamo ongenakuphela ophefumulelwe yicawe</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL009">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL009')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL009"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL010"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL010}
                        alt="Peace Dove tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL010, "Peace Dove tombstone design")}
                        data-testid="img-design-EL010"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL010"
                      >
                        EL010
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL010"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL010">
                          Peace Dove
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL010">
                          Ubuhle nokuthula kubuchwepheshe begolide.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Ijuba legolide elihle nge-olive branch</span>
                            <span className="text-xs font-semibold">• Izakhi zomngcele ezihlobisile</span>
                            <span className="text-xs font-semibold">• Isitayela sendulo kodwa samanje</span>
                            <span className="text-xs font-semibold">⭐ Kuqoshwe ngqo kwi-granite (igolide/isilivere)</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL010">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL010')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL010"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL011"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL011}
                        alt="Sacred Hands tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL011, "Sacred Hands tombstone design")}
                        data-testid="img-design-EL011"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL011"
                      >
                        EL011
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL011"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL011">
                          Sacred Hands
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL011">
                          Uphawu lokholo nokuvikelwa kwaphezulu.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Izandla zegolide ezibambe isiphambano</span>
                            <span className="text-xs font-semibold">• Umklamo wokuvikelwa komoya</span>
                            <span className="text-xs font-semibold">• Imininingwane yomngcele wejiyometri phansi</span>
                            <span className="text-xs font-semibold">⭐ Kuqoshwe ngqo kwi-granite (igolide/isilivere)</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL011">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL011')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL011"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL012"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL012}
                        alt="Classic Scrolls tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL012, "Classic Scrolls tombstone design")}
                        data-testid="img-design-EL012"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL012"
                      >
                        EL012
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL012"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL012">
                          Classic Scrolls
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL012">
                          Ubuhle obungenakuphela obunemininingwane ehlobisile.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Umklamo wegolide ozungezile ocwengiswayo</span>
                            <span className="text-xs font-semibold">• Ama-flourishes amaceleni alinganisiwe ngokuphelele</span>
                            <span className="text-xs font-semibold">• Izakhi zokuhlobisa eziyinkimbinkimbi</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL012">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL012')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL012"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL013"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL013}
                        alt="African Sunset tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL013, "African Sunset tombstone design")}
                        data-testid="img-design-EL013"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL013"
                      >
                        EL013
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL013"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL013">
                          African Sunset
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL013">
                          Lapho izinkumbulo zihlangana nelanga lishona.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Umklamo wokuhlwa kwelanga lase-Afrika</span>
                            <span className="text-xs font-semibold">• I-frame yephethini lejiyometri yendabuko</span>
                            <span className="text-xs font-semibold">• Ukuxubana okuphelele kwamasiko nobuhle</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL013">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL013')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL013"
                        >
                          Khetha Umklamo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL014"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL014}
                        alt="Garden of Memory tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL014, "Garden of Memory tombstone design")}
                        data-testid="img-design-EL014"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL014"
                      >
                        EL014
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL014"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL014">
                          Garden of Memory
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL014">
                          Izimbali ezihle ezinobuhle obungenakuphela.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Ukuhlela kwe-magnolia emhlophe namaqabunga</span>
                            <span className="text-xs font-semibold">• Ama-accents amagatsha aluhlaza entsha</span>
                            <span className="text-xs font-semibold">• Isitayela sendulo kodwa samanje</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Kusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL014">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL014')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL014"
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
                          Ukutyhileka kwexesha ngabuntsundu.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• I-frame ye-oval ekhangayo enesigolide</span>
                            <span className="text-xs font-semibold">• Isizinda esinezityalo ezincinci</span>
                            <span className="text-xs font-semibold">• Elifanelekileyo kwizikhokelo zemveli</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                          Ukubhiyozela amasiko ngeempawu ezibonakalayo
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-sunset esityebileyo</span>
                            <span className="text-xs font-semibold">• Iipatheni zemveli ze-Afrika</span>
                            <span className="text-xs font-semibold">• Iimpawu zamasiko kunye neempawu</span>
                            <span className="text-xs font-semibold">• Ukutolikwa kwanamuhla kwemveli</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                          Ubukhulu bendalo ekucingeni okuthethe.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Umboniso omangalisayo wentaba</span>
                            <span className="text-xs font-semibold">• I-frame entle eyindilinga</span>
                            <span className="text-xs font-semibold">• Imeko engenangingqi</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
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
                          Ubuhle beentyatyambo obungenakuphela.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Iintyatyambo ze-magnolia ezimhlophe</span>
                            <span className="text-xs font-semibold">• Izimpawu zegolide ezincinci</span>
                            <span className="text-xs font-semibold">• Ukuxuba okuthambileyo nokuhle</span>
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
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL004"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL005"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL005}
                        alt="Heavenly Simplicity tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL005, "Heavenly Simplicity tombstone design")}
                        data-testid="img-design-EL005"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL005"
                      >
                        EL005
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL005"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL005">
                          Heavenly Simplicity
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL005">
                          Ubuhle banamhlanje obunomoya wezulu.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• I-granite & isizinda samafu athambileyo</span>
                            <span className="text-xs font-semibold">• Uyilo lwanamhlanje oluncinci</span>
                            <span className="text-xs font-semibold">• Umoya othambileyo nexesha loxolo</span>
                            <span className="text-xs font-semibold">• Ibhalansi egqibeleleyo yobulula nobuhle</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL005">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL005')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL005"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL006"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL006}
                        alt="Royal Blooms tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL006, "Royal Blooms tombstone design")}
                        data-testid="img-design-EL006"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL006"
                      >
                        EL006
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL006"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL006">
                          Royal Blooms
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL006">
                          Iintyatyambo eziyinkosi ngemibala ethambileyo yamagqabi aluhlaza.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• I-granite & iiroza ezipink nezimfusa</span>
                            <span className="text-xs font-semibold">• Iphaneli ye-taupe entle</span>
                            <span className="text-xs font-semibold">• Uyilo lwangoku lwesangqa</span>
                            <span className="text-xs font-semibold">• Isimbo sothando lwanamhlanje</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL006">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL006')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL006"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL007"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL007}
                        alt="Starlet Garden tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL007, "Starlet Garden tombstone design")}
                        data-testid="img-design-EL007"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL007"
                      >
                        EL007
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL007"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL007">
                          Starlet Garden
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL007">
                          Ubuhle bezityalo banamhlanje obunomongo wezulu.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• I-eucalyptus entsha neeroza ezimhlophe</span>
                            <span className="text-xs font-semibold">• Izakhelo ezintathu zegolide le-rose</span>
                            <span className="text-xs font-semibold">• Isizinda esincinci seenkwenkwezi</span>
                            <span className="text-xs font-semibold">• Isimbo sezityalo sanamhlanje</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL007">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL007')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL007"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL008"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL008}
                        alt="Geometric Bloom tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL008, "Geometric Bloom tombstone design")}
                        data-testid="img-design-EL008"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL008"
                      >
                        EL008
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL008"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL008">
                          Geometric Bloom
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL008">
                          Iintyatyambo zanamhlanje ezinobugcisa.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Iintyatyambo ze-anemone eziluhlaza</span>
                            <span className="text-xs font-semibold">• Iimagnolia ezimhlophe ezicocekileyo</span>
                            <span className="text-xs font-semibold">• Isakhelo se-pentagon sejiyometri</span>
                            <span className="text-xs font-semibold">• Isiphawuli segolide sobugcisa</span>
                            <span className="text-xs font-semibold">• Iinkcukacha zamagqabi aluhlaza</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL008">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL008')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL008"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL009"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL009}
                        alt="Cathedral Grace tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL009, "Cathedral Grace tombstone design")}
                        data-testid="img-design-EL009"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL009"
                      >
                        EL009
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL009"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL009">
                          Cathedral Grace
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL009">
                          Ubuhle bokwakha ngokulinganisela okungcwele.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Iiarches zegolide zakudala</span>
                            <span className="text-xs font-semibold">• Iinkcukacha zedayimani</span>
                            <span className="text-xs font-semibold">• Umsebenzi womgca wejiyometri</span>
                            <span className="text-xs font-semibold">• Uyilo olungenakuphela oluphefumulelwe yicawa</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL009">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL009')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL009"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL010"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL010}
                        alt="Peace Dove tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL010, "Peace Dove tombstone design")}
                        data-testid="img-design-EL010"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL010"
                      >
                        EL010
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL010"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL010">
                          Peace Dove
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL010">
                          Ubuhle noxolo kubugcisa begolide.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Ihobe legolide elihle ngesebe le-olive</span>
                            <span className="text-xs font-semibold">• Izinto zomngcele ezihombisiweyo</span>
                            <span className="text-xs font-semibold">• Isimbo sakudala kodwa sanamhlanje</span>
                            <span className="text-xs font-semibold">⭐ Kubhalwe ngqo ku-granite (igolide/isilivere)</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL010">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL010')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL010"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL011"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL011}
                        alt="Sacred Hands tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL011, "Sacred Hands tombstone design")}
                        data-testid="img-design-EL011"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL011"
                      >
                        EL011
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL011"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL011">
                          Sacred Hands
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL011">
                          Uphawu lokholo nokukhusela okungcwele.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Izandla zegolide ezibamba umnqamlezo</span>
                            <span className="text-xs font-semibold">• Uyilo lokukhusela ngokwasemoyeni</span>
                            <span className="text-xs font-semibold">• Iinkcukacha zomngcele wejiyometri ezantsi</span>
                            <span className="text-xs font-semibold">⭐ Kubhalwe ngqo ku-granite (igolide/isilivere)</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL011">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL011')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL011"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL012"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL012}
                        alt="Classic Scrolls tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL012, "Classic Scrolls tombstone design")}
                        data-testid="img-design-EL012"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL012"
                      >
                        EL012
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL012"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL012">
                          Classic Scrolls
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL012">
                          Ubuhle obungenakuphela obunezihombo ezihombisiweyo.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Isizinda se-granite</span>
                            <span className="text-xs font-semibold">• Uyilo lwegolide olunobuchule</span>
                            <span className="text-xs font-semibold">• Izihombo ezichanekileyo ngokugqibeleleyo</span>
                            <span className="text-xs font-semibold">• Izinto zokuhombisa ezintsonkothileyo</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL012">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL012')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL012"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL013"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL013}
                        alt="African Sunset tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL013, "African Sunset tombstone design")}
                        data-testid="img-design-EL013"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL013"
                      >
                        EL013
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL013"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL013">
                          African Sunset
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL013">
                          Apho iinkumbulo zidibana nelanga elitshonayo.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Uyilo lwemiboniso yase-Afrika elitshonayo</span>
                            <span className="text-xs font-semibold">• Isakhelo sepateni yejiyometri yemveli</span>
                            <span className="text-xs font-semibold">• Ukuxutywa okugqibeleleyo kwenkcubeko nobuhle</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL013">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL013')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL013"
                        >
                          Khetha Uyilo
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card 
                    className="flex-shrink-0 w-72 sm:w-80 md:w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow flex flex-col"
                    style={{ scrollSnapAlign: "start", minHeight: "520px" }}
                    data-testid="card-design-EL014"
                  >
                    <div className="relative">
                      <img 
                        src={frontImages.EL014}
                        alt="Garden of Memory tombstone design"
                        className="w-full h-auto object-contain bg-muted rounded-t-xl cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => openModal(frontImages.EL014, "Garden of Memory tombstone design")}
                        data-testid="img-design-EL014"
                      />
                      <Badge 
                        className="absolute top-4 left-4 bg-primary text-primary-foreground"
                        data-testid="badge-design-code-EL014"
                      >
                        EL014
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-full"
                        data-testid="button-favorite-EL014"
                      >
                        <Heart className="text-muted-foreground hover:text-primary" />
                      </Button>
                    </div>
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex-grow">
                        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-design-name-EL014">
                          Garden of Memory
                        </h3>
                        <p className="text-muted-foreground mb-4" data-testid="text-design-description-EL014">
                          Iintyatyambo ezihle ezinobuhle obungenakuphela.
                        </p>
                        
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1 min-h-[2rem]">
                            <span className="text-xs font-semibold">• Ukucwangciswa kwe-magnolia emhlophe namagqabi</span>
                            <span className="text-xs font-semibold">• Izimpawu zamagqabi aluhlaza entsha</span>
                            <span className="text-xs font-semibold">• Isimbo sakudala kodwa sanamhlanje</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <div>
                          <span className="text-sm text-muted-foreground">Ukusuka ku</span>
                          <div className="text-2xl font-bold text-primary" data-testid="text-design-price-EL014">
                            R3,497
                          </div>
                        </div>
                        <Button 
                          onClick={() => selectDesign('EL014')}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-6 py-2 text-sm sm:text-base"
                          data-testid="button-select-EL014"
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
              className="absolute left-1 sm:left-0 top-1/2 -translate-y-1/2 sm:-translate-x-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xl hover:shadow-3xl z-10 w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 sm:border-4 border-white"
              onClick={() => scrollDesigns("left")}
              data-testid="button-scroll-left"
            >
              <ChevronLeft size={24} className="sm:w-8 sm:h-8 text-primary-foreground" />
            </Button>
            <Button
              variant="default"
              className="absolute right-1 sm:right-0 top-1/2 -translate-y-1/2 sm:translate-x-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-2xl hover:shadow-3xl z-10 w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2 sm:border-4 border-white"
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
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-lg font-semibold" 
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
              className="bg-primary hover:bg-primary/90 text-primary-foreground w-full sm:w-auto px-6 py-3 md:px-10 md:py-4 text-lg font-semibold" 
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