import { Link } from "wouter";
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
import { designImages } from "@/assets/designImages";
import { ImageModal, useImageModal } from "@/components/ImageModal";
import { useState, useEffect } from "react";
import problemsSolutionsImage from "@assets/problems_solutions_image.png";

// Import customisation images
import EngravedNameImage from '@assets/image_1758030741988.png';
import EngravedPillarsImage from '@assets/image_1758030809291.png';
import PolishedBackImage from '@assets/image_1758030839926.png';
import InstallationImage from '@assets/installation_image.png';

export default function Homepage() {
  const { isOpen, imageSrc, imageAlt, openModal, closeModal } = useImageModal();
  const [currentDesignIndex, setCurrentDesignIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const allDesigns = [
    { id: "EL001", name: "Classic Elegance", imageUrl: designImages.EL001, category: "Modern", description: "Timeless tribute with gentle floral backdrop." },
    { id: "EL002", name: "African Legacy", imageUrl: designImages.EL002, category: "Modern", description: "Celebrating cultural heritage with vibrant symbolism" },
    { id: "EL003", name: "Mountain Majesty", imageUrl: designImages.EL003, category: "Modern", description: "Natures grandeur in peaceful reflection." },
    { id: "EL004", name: "Golden Blooms", imageUrl: designImages.EL004, category: "Modern", description: "Elegant floral grace with timeless beauty." },
    { id: "EL005", name: "Heavenly Simplicity", imageUrl: designImages.EL005, category: "Modern", description: "Modern grace with celestial charm." },
    { id: "EL006", name: "Royal Blooms", imageUrl: designImages.EL006, category: "Modern", description: "Majestic florals in soft purple hues." },
    { id: "EL007", name: "Starlet Garden", imageUrl: designImages.EL007, category: "Modern", description: "Modern botanical elegance with celestial charm." },
    { id: "EL008", name: "Geometric Bloom", imageUrl: designImages.EL008, category: "Modern", description: "Contemporary florals with artistic flair." },
    { id: "EL009", name: "Cathedral Grace", imageUrl: designImages.EL009, category: "Modern", description: "Architectural elegance with sacred symmetry." },
    { id: "EL010", name: "Peace Dove", imageUrl: designImages.EL010, category: "Modern", description: "Grace and serenity in golden artistry." },
    { id: "EL011", name: "Sacred Hands", imageUrl: designImages.EL011, category: "Modern", description: "A symbol of faith and divine protection." },
    { id: "EL012", name: "Classic Scrolls", imageUrl: designImages.EL012, category: "Modern", description: "Timeless elegance with ornate detailing." },
    { id: "EL013", name: "African Sunset", imageUrl: designImages.EL013, category: "Modern", description: "Where memories meet the setting sun." },
    { id: "EL014", name: "Garden of Memory", imageUrl: designImages.EL014, category: "Modern", description: "Elegant florals with timeless beauty." }
  ];

  const itemsPerPage = isMobile ? 1 : 3;
  // Show current design(s) based on pagination for both mobile and desktop
  const featuredDesigns = allDesigns.slice(currentDesignIndex, currentDesignIndex + itemsPerPage);
  const totalPages = Math.ceil(allDesigns.length / itemsPerPage);

  const nextDesigns = () => {
    setCurrentDesignIndex((prev) => {
      const next = prev + itemsPerPage;
      return next >= allDesigns.length ? 0 : next;
    });
  };

  const prevDesigns = () => {
    setCurrentDesignIndex((prev) => {
      const previous = prev - itemsPerPage;
      return previous < 0 ? Math.max(0, allDesigns.length - itemsPerPage) : previous;
    });
  };

  const goToPage = (pageIndex: number) => {
    setCurrentDesignIndex(pageIndex * itemsPerPage);
  };

  const goToItem = (itemIndex: number) => {
    // For mobile, scroll to specific item
    const container = document.querySelector('.mobile-carousel-container');
    if (container && isMobile) {
      const cardWidth = 320 + 16; // card width + gap
      container.scrollTo({
        left: itemIndex * cardWidth,
        behavior: 'smooth'
      });
    }
  };

  const services = [
    {
      icon: Gem,
      title: "Premium Granite Memorials",
      description: "Crafted from real Rustenburg granite, so your tribute stays strong and beautiful for years."
    },
    {
      icon: Palette,
      title: "Personalisation Options",
      description: "Add names, dates, messages, or even a vibrant full-colour photo plaque."
    },
    {
      icon: Truck,
      title: "Fast Delivery",
      description: "Nationwide delivery within 7–10 days, so your memorial is ready when it matters most."
    },
    {
      icon: Wrench,
      title: "Easy Installation",
      description: "Every package includes materials, a step-by-step guide, and a video tutorial — simple and stress-free."
    },
    {
      icon: UserCheck,
      title: "Optional Installation",
      description: "Prefer help? Choose professional installation for an additional fee."
    },
    {
      icon: CreditCard,
      title: "Policy Integration",
      description: "Apply your funeral policy payout directly with a unique coupon code — only pay extra if you add upgrades."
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
      <section className="bg-gradient-to-b from-granite-50 via-background to-granite-50 py-10 md:py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            {/* Trust Rating */}
            <div className="flex justify-center items-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-yellow-400 text-2xl">⭐</span>
              ))}
            </div>
            <p className="text-lg text-muted-foreground mb-6">
              Trusted by thousands of families across South Africa
            </p>
            
            <h1 className="text-3xl md:text-5xl font-bold text-foreground font-serif mb-6">
              A beautiful granite memorial
              <span className="text-primary"> delivered to your door</span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground mb-6 max-w-3xl mx-auto leading-relaxed">
              Honour your loved one with a lasting tribute in just 7–10 days – simple, 
              affordable, and stress-free.
            </p>
            <p className="text-base md:text-lg text-muted-foreground mb-8 max-w-3xl mx-auto font-normal">
              Choose a design, add details, and receive everything you need to 
              install it yourself. Prefer help? We can install it for you at additional fee.
            </p>
            
            {/* Call to Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/catalog">
                <Button className="bg-primary hover:bg-green-700 text-primary-foreground w-full sm:w-auto px-6 py-3 md:px-10 md:py-4 text-lg font-semibold" data-testid="button-start-order">
                  Start Your Order
                </Button>
              </Link>
              <Button 
                variant="outline" 
                className="border-border hover:bg-accent text-foreground w-full sm:w-auto px-6 py-3 md:px-10 md:py-4 text-lg font-semibold"
                onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
                data-testid="button-learn-how"
              >
                Learn How It Works
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Premium Memorial Design Collection */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-premium-collection-title">
              Premium Memorial Design <span className="text-primary">Collection</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
              Explore timeless designs, ready to be personalised and delivered within days.
            </p>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <ChevronLeft className="w-4 h-4" />
              <span>Use arrows to browse designs</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {/* EL001 Classic Elegance */}
            <Card className="group hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="relative">
                  <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground z-10" data-testid="badge-el001">
                    EL001
                  </Badge>
                  <img 
                    src={designImages.EL001}
                    alt="Classic Elegance memorial design"
                    className="w-full h-96 object-contain bg-granite-50 rounded-t-lg"
                    data-testid="img-classic-elegance"
                  />
                  <button 
                    className="absolute top-3 right-3 p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
                    data-testid="button-favorite-el001"
                  >
                    <Heart className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-classic-elegance-title">
                    Classic Elegance
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Timeless tribute with gentle floral backdrop.
                  </p>
                  <div className="space-y-2 text-xs text-muted-foreground mb-4">
                    <p>• Granite background</p>
                    <p>• Elegant gold-trimmed oval frame</p>
                    <p>• Delicate floral backdrop</p>
                    <p>• Perfect for classic and refined preferences</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Starting from</p>
                      <p className="text-lg font-bold text-primary" data-testid="text-classic-elegance-price">
                        R2,997
                      </p>
                    </div>
                    <Link href="/design-selection">
                      <Button className="bg-primary hover:bg-green-700 text-primary-foreground" data-testid="button-select-classic-elegance">
                        Select Design
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* EL002 African Legacy */}
            <Card className="group hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="relative">
                  <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground z-10" data-testid="badge-el002">
                    EL002
                  </Badge>
                  <img 
                    src={designImages.EL002}
                    alt="African Legacy memorial design"
                    className="w-full h-96 object-contain bg-granite-50 rounded-t-lg"
                    data-testid="img-african-legacy"
                  />
                  <button 
                    className="absolute top-3 right-3 p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
                    data-testid="button-favorite-el002"
                  >
                    <Heart className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-african-legacy-title">
                    African Legacy
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Celebrating cultural heritage with vibrant symbolism.
                  </p>
                  <div className="space-y-2 text-xs text-muted-foreground mb-4">
                    <p>• Rich earth-tone sunset backdrop</p>
                    <p>• Authentic African tribal pattern</p>
                    <p>• Cultural motifs and symbols</p>
                    <p>• Contemporary interpretation of traditional design</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Starting from</p>
                      <p className="text-lg font-bold text-primary" data-testid="text-african-legacy-price">
                        R2,997
                      </p>
                    </div>
                    <Link href="/design-selection">
                      <Button className="bg-primary hover:bg-green-700 text-primary-foreground" data-testid="button-select-african-legacy">
                        Select Design
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* EL003 Mountain Majesty */}
            <Card className="group hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="relative">
                  <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground z-10" data-testid="badge-el003">
                    EL003
                  </Badge>
                  <img 
                    src={designImages.EL003}
                    alt="Mountain Majesty memorial design"
                    className="w-full h-96 object-contain bg-granite-50 rounded-t-lg"
                    data-testid="img-mountain-majesty"
                  />
                  <button 
                    className="absolute top-3 right-3 p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
                    data-testid="button-favorite-el003"
                  >
                    <Heart className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-mountain-majesty-title">
                    Mountain Majesty
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Natures grandeur in peaceful reflection.
                  </p>
                  <div className="space-y-2 text-xs text-muted-foreground mb-4">
                    <p>• Granite background</p>
                    <p>• Stunning mountain landscape backdrop</p>
                    <p>• Elegant arch-shaped frame</p>
                    <p>• Misty, atmospheric setting</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Starting from</p>
                      <p className="text-lg font-bold text-primary" data-testid="text-mountain-majesty-price">
                        R2,997
                      </p>
                    </div>
                    <Link href="/design-selection">
                      <Button className="bg-primary hover:bg-green-700 text-primary-foreground" data-testid="button-select-mountain-majesty">
                        Select Design
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* EL004 Golden Blooms */}
            <Card className="group hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="relative">
                  <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground z-10" data-testid="badge-el004">
                    EL004
                  </Badge>
                  <img 
                    src={designImages.EL004}
                    alt="Golden Blooms memorial design"
                    className="w-full h-96 object-contain bg-granite-50 rounded-t-lg"
                    data-testid="img-golden-blooms"
                  />
                  <button 
                    className="absolute top-3 right-3 p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
                    data-testid="button-favorite-el004"
                  >
                    <Heart className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-golden-blooms-title">
                    Golden Blooms
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Elegant floral grace with timeless beauty.
                  </p>
                  <div className="space-y-2 text-xs text-muted-foreground mb-4">
                    <p>• Granite background</p>
                    <p>• Pure white magnolia blooms</p>
                    <p>• Delicate gold leaf accents</p>
                    <p>• Soft, elegant composition</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Starting from</p>
                      <p className="text-lg font-bold text-primary" data-testid="text-golden-blooms-price">
                        R2,997
                      </p>
                    </div>
                    <Link href="/design-selection">
                      <Button className="bg-primary hover:bg-green-700 text-primary-foreground" data-testid="button-select-golden-blooms">
                        Select Design
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Designs */}
      <section className="py-10 md:py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-featured-title">
              Featured Memorial Designs
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Discover our most popular memorial designs, each crafted with precision and respect
            </p>
          </div>
          
          <div className="relative">
            {/* Desktop Navigation Arrows - Large and Prominent */}
            <Button
              variant="default"
              className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-6 bg-primary hover:bg-green-700 text-primary-foreground shadow-2xl hover:shadow-3xl z-10 w-16 h-16 rounded-full border-4 border-white items-center justify-center"
              onClick={prevDesigns}
              aria-label="Previous designs"
              data-testid="button-prev-designs"
            >
              <ChevronLeft size={32} className="text-primary-foreground" />
            </Button>
            
            <Button
              variant="default"
              className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-6 bg-primary hover:bg-green-700 text-primary-foreground shadow-2xl hover:shadow-3xl z-10 w-16 h-16 rounded-full border-4 border-white items-center justify-center"
              onClick={nextDesigns}
              aria-label="Next designs"
              data-testid="button-next-designs"
            >
              <ChevronRight size={32} className="text-primary-foreground" />
            </Button>
            
            {/* Mobile: Single Design Display */}
            <div className="md:hidden mb-8">
              <div className="flex justify-center px-4">
                {featuredDesigns.map((design) => (
                  <Card 
                    key={design.id} 
                    className="group hover:shadow-lg transition-shadow duration-300 w-full max-w-sm mx-auto" 
                    data-testid={`card-featured-${design.id}`}
                  >
                    <div className="relative overflow-hidden rounded-t-lg flex justify-center items-center bg-granite-50">
                      <img 
                        src={design.imageUrl}
                        alt={design.name}
                        className="max-w-full h-48 object-contain group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                        onClick={() => openModal(design.imageUrl, design.name)}
                        loading="lazy"
                        decoding="async"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
                        {design.id}
                      </Badge>
                    </div>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-semibold text-foreground mb-2">{design.name}</h3>
                      <p className="text-muted-foreground mb-4" data-testid={`text-design-description-${design.id}`}>{design.description}</p>
                      <Link href="/catalog">
                        <Button className="bg-primary hover:bg-green-700 text-primary-foreground w-full px-6 py-3 md:px-10 md:py-4 text-lg font-semibold" data-testid={`button-view-${design.id}`}>
                          View Design
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Desktop: Grid Layout with Pagination */}
            <div className="hidden md:grid md:grid-cols-3 gap-8 mb-8">
              {featuredDesigns.map((design) => (
                <Card 
                  key={design.id} 
                  className="group hover:shadow-lg transition-shadow duration-300" 
                  data-testid={`card-featured-${design.id}`}
                >
                  <div className="relative overflow-hidden rounded-t-lg">
                    <img 
                      src={design.imageUrl}
                      alt={design.name}
                      className="w-full h-48 object-contain bg-granite-50 group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                      onClick={() => openModal(design.imageUrl, design.name)}
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
                      {design.id}
                    </Badge>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold text-foreground mb-2">{design.name}</h3>
                    <p className="text-muted-foreground mb-4" data-testid={`text-design-description-${design.id}`}>{design.description}</p>
                    <Link href="/catalog">
                      <Button className="bg-primary hover:bg-green-700 text-primary-foreground w-full px-6 py-3 md:px-10 md:py-4 text-lg font-semibold" data-testid={`button-view-${design.id}`}>
                        View Design
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            
            {/* Mobile: Arrow Navigation - Large and Prominent */}
            <div className="md:hidden flex justify-center gap-4 items-center mb-4">
              <Button
                variant="default"
                className="bg-primary hover:bg-green-700 text-primary-foreground shadow-2xl hover:shadow-3xl w-16 h-16 rounded-full border-4 border-white flex items-center justify-center"
                onClick={prevDesigns}
                aria-label="Previous design"
                data-testid="button-mobile-prev"
              >
                <ChevronLeft size={32} className="text-primary-foreground" />
              </Button>
              
              <span className="text-muted-foreground text-sm font-medium px-4">
                {currentDesignIndex + 1} of {allDesigns.length}
              </span>
              
              <Button
                variant="default"
                className="bg-primary hover:bg-green-700 text-primary-foreground shadow-2xl hover:shadow-3xl w-16 h-16 rounded-full border-4 border-white flex items-center justify-center"
                onClick={nextDesigns}
                aria-label="Next design"
                data-testid="button-mobile-next"
              >
                <ChevronRight size={32} className="text-primary-foreground" />
              </Button>
            </div>
            
            {/* Desktop: Page Dots for Grid Pagination */}
            <div className="hidden md:flex justify-center gap-2 mb-4" role="tablist" aria-label="Design carousel navigation">
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToPage(index)}
                  className={`w-8 h-8 rounded-full transition-colors flex items-center justify-center ${
                    Math.floor(currentDesignIndex / itemsPerPage) === index
                      ? 'bg-primary'
                      : 'bg-muted-foreground/30'
                  }`}
                  aria-label={`Go to page ${index + 1}`}
                  role="tab"
                  aria-selected={Math.floor(currentDesignIndex / itemsPerPage) === index}
                  data-testid={`dot-indicator-${index}`}
                >
                  <span className={`w-2 h-2 rounded-full ${
                    Math.floor(currentDesignIndex / itemsPerPage) === index
                      ? 'bg-primary-foreground'
                      : 'bg-current'
                  }`} />
                </button>
              ))}
            </div>
          </div>
          
          <div className="text-center">
            <Link href="/catalog">
              <Button className="bg-primary hover:bg-green-700 text-primary-foreground w-full sm:w-auto px-6 py-3 md:px-10 md:py-4 text-lg font-semibold" data-testid="button-view-all-designs">
                View All 14 Designs
                <ChevronRight className="ml-2" size={20} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Upgrades & Customisation */}
      <section className="py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-customisation-title">
              Upgrades & Customisation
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
                    alt="Engraved name on base customisation"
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
                    alt="Engraved pillars customisation"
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
                    alt="Polished back and sides customisation"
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
                  <img 
                    src={InstallationImage}
                    alt="Professional memorial installation service"
                    className="w-full h-48 object-contain bg-granite-50 rounded-lg mx-auto"
                    data-testid="img-professional-installation"
                  />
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

      {/* Problem & Solution Section */}
      <section className="py-10 md:py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-problem-solution-title">
              Finding the right tombstone is overwhelming
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We simplify the process for your peace of mind.
            </p>
          </div>
          
          {/* Mobile: Text Lists (base and sm breakpoints) */}
          <div className="block md:hidden">
            <div className="space-y-12 max-w-2xl mx-auto">
              {/* Problems Section */}
              <div>
                <h3 className="text-2xl font-bold text-foreground text-center mb-8" data-testid="text-problems-title">
                  The Problems
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4 p-4 bg-card rounded-lg border-l-4 border-red-500" data-testid="problem-item-1">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      <X className="w-5 h-5 text-red-600" aria-hidden="true" />
                    </div>
                    <p className="text-foreground font-medium">Cash payouts get spent elsewhere, leaving no memorial</p>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-card rounded-lg border-l-4 border-red-500" data-testid="problem-item-2">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      <X className="w-5 h-5 text-red-600" aria-hidden="true" />
                    </div>
                    <p className="text-foreground font-medium">Organising a tombstone feels overwhelming during grief</p>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-card rounded-lg border-l-4 border-red-500" data-testid="problem-item-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      <X className="w-5 h-5 text-red-600" aria-hidden="true" />
                    </div>
                    <p className="text-foreground font-medium">Standard tombstones take months to complete</p>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-card rounded-lg border-l-4 border-red-500" data-testid="problem-item-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      <X className="w-5 h-5 text-red-600" aria-hidden="true" />
                    </div>
                    <p className="text-foreground font-medium">Families worry installation is too hard or costly</p>
                  </div>
                </div>
              </div>

              {/* Solutions Section */}
              <div>
                <h3 className="text-2xl font-bold text-foreground text-center mb-8" data-testid="text-solutions-title">
                  Our Solutions
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4 p-4 bg-card rounded-lg border-l-4 border-green-500" data-testid="solution-item-1">
                    <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-600" aria-hidden="true" />
                    </div>
                    <p className="text-foreground font-medium">We turn your payout into a ready-to-install tombstone</p>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-card rounded-lg border-l-4 border-green-500" data-testid="solution-item-2">
                    <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-600" aria-hidden="true" />
                    </div>
                    <p className="text-foreground font-medium">Order online or in-branch in minutes — we handle the rest</p>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-card rounded-lg border-l-4 border-green-500" data-testid="solution-item-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-600" aria-hidden="true" />
                    </div>
                    <p className="text-foreground font-medium">Our DIY memorials arrive in 7–10 days</p>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-card rounded-lg border-l-4 border-green-500" data-testid="solution-item-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-600" aria-hidden="true" />
                    </div>
                    <p className="text-foreground font-medium">Simple guide & video included — or choose pro installation</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop: Problems vs Solutions Image (md+ breakpoints) */}
          <div className="hidden md:flex justify-center">
            <div className="max-w-4xl mx-auto">
              <img 
                src={problemsSolutionsImage} 
                alt="Problems vs Solutions comparison: Problems include cash payouts getting spent elsewhere, overwhelming organization during grief, months-long traditional processes, and installation worries. Solutions include turning payouts into ready tombstones, quick online ordering, 7-10 day delivery, and simple installation guides."
                className="w-full h-auto rounded-lg shadow-lg"
                loading="lazy"
                decoding="async"
                sizes="(min-width: 768px) 100vw, 0px"
                data-testid="img-problems-solutions"
              />
            </div>
          </div>
        </div>
      </section>
      {/* Built to Make It Easy Section */}
      <section id="services" className="py-10 md:py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-services-title">
              Built to Make It Easy
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Smart solutions designed so every family can honour their loved one quickly, affordably, and without stress.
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
      <section className="py-10 md:py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-how-it-works-title">
              How It Works
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <div className="text-center" data-testid="step-1">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Grid3x3 className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Choose a Design</h3>
              <p className="text-muted-foreground">Select from our catalogue of memorial styles.</p>
            </div>
            
            <div className="text-center" data-testid="step-2">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Palette className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Upgrade and Customisation</h3>
              <p className="text-muted-foreground">Add engraving, polishing, and professional installation options.</p>
            </div>
            
            <div className="text-center" data-testid="step-3">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Edit className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Personalise & Order</h3>
              <p className="text-muted-foreground">Add details, apply your policy coupon, and confirm your order.</p>
            </div>
            
            <div className="text-center" data-testid="step-4">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Receive & Install</h3>
              <p className="text-muted-foreground">Delivered in 7–10 days with full instructions (DIY or professional installation option).</p>
            </div>
          </div>
        </div>
      </section>


      {/* Testimonials and Case Studies Section */}
      <section className="py-10 md:py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-testimonials-title">
              Testimonials and Case Studies
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="p-6 text-center" data-testid="testimonial-1">
              <CardContent className="p-0">
                <Quote className="text-primary mx-auto mb-4" size={32} />
                <p className="text-muted-foreground mb-4 italic">
                  "Ordering was simple and the instructions made installation easy. Delivered in a week — just in time."
                </p>
                <p className="text-foreground font-semibold">— Nomsa M.</p>
              </CardContent>
            </Card>
            
            <Card className="p-6 text-center" data-testid="testimonial-2">
              <CardContent className="p-0">
                <Quote className="text-primary mx-auto mb-4" size={32} />
                <p className="text-muted-foreground mb-4 italic">
                  "Our family could set it up together — very meaningful. The guidance video made it simple."
                </p>
                <p className="text-foreground font-semibold">— Peter K.</p>
              </CardContent>
            </Card>
            
            <Card className="p-6 text-center" data-testid="testimonial-3">
              <CardContent className="p-0">
                <Quote className="text-primary mx-auto mb-4" size={32} />
                <p className="text-muted-foreground mb-4 italic">
                  "Beautiful granite and design. The coupon code made it stress-free to apply my policy payout."
                </p>
                <p className="text-foreground font-semibold">— Thandi D.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      {/* FAQ Section */}
      <section className="py-10 md:py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-faq-title">
              FAQ Section
            </h2>
          </div>
          
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="w-full" data-testid="faq-accordion">
              <AccordionItem value="granite" data-testid="faq-granite">
                <AccordionTrigger className="text-left">Is it real granite?</AccordionTrigger>
                <AccordionContent>
                  Yes, we use premium Rustenburg granite.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="delivery" data-testid="faq-delivery">
                <AccordionTrigger className="text-left">How long does delivery take?</AccordionTrigger>
                <AccordionContent>
                  7–10 days nationwide.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="installation" data-testid="faq-installation">
                <AccordionTrigger className="text-left">How difficult is installation?</AccordionTrigger>
                <AccordionContent>
                  Very simple with our included guide and video.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="customisation" data-testid="faq-customisation">
                <AccordionTrigger className="text-left">Can I add a photo or engraving?</AccordionTrigger>
                <AccordionContent>
                  Yes, we offer high-definition UV photo plaques and gold/silver engraving.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="policy" data-testid="faq-policy">
                <AccordionTrigger className="text-left">How does the policy payout work?</AccordionTrigger>
                <AccordionContent>
                  You receive a coupon code equal to your benefit, applied at checkout.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="delivery-area" data-testid="faq-delivery-area">
                <AccordionTrigger className="text-left">Do you deliver everywhere?</AccordionTrigger>
                <AccordionContent>
                  Yes — we deliver nationwide, with small surcharges for farms or townships.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="professional-install" data-testid="faq-professional-install">
                <AccordionTrigger className="text-left">Can you install it for me?</AccordionTrigger>
                <AccordionContent>
                  Yes, professional installation is available at a fee.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>
      {/* Call to Action */}
      <section className="py-10 md:py-20 bg-gradient-to-r from-granite-800 to-granite-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold font-serif mb-8" data-testid="text-cta-title">
            Create a lasting tribute today.
          </h2>
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-8">
            <Link href="/catalog">
              <Button className="bg-primary hover:bg-green-700 text-primary-foreground w-full sm:w-auto px-6 py-3 md:px-10 md:py-4 text-lg font-semibold" data-testid="button-start-order">
                Start Your Order
                <ChevronRight className="ml-2" size={20} />
              </Button>
            </Link>
          </div>
          <p className="text-granite-200 text-lg max-w-xl mx-auto">
            Call us or visit your nearest funeral parlour partner.
          </p>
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