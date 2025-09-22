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
import { designImages } from "@/assets/designImages";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { type TombstoneDesign } from "@shared/schema";
import { formatPrice } from "@/lib/pricing";
import problemsSolutionsImage from "@assets/problems_solutions_image.png";

// Import customisation images
import EngravedNameImage from '@assets/image_1758030741988.png';
import EngravedPillarsImage from '@assets/image_1758030809291.png';
import PolishedBackImage from '@assets/image_1758030839926.png';
import InstallationImage from '@assets/installation_image.png';

export default function Homepage() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: designs = [], isLoading } = useQuery<TombstoneDesign[]>({
    queryKey: ["/api/designs"],
  });

  const filteredDesigns = selectedCategory === "all" 
    ? designs 
    : designs.filter(design => design.category?.toLowerCase() === selectedCategory.toLowerCase());

  const categories = [
    { id: "all", label: "All Designs" },
    { id: "modern", label: "Modern" },
    { id: "custom", label: "Custom" },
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
      title: "Dedicated Support",
      description: "Our team's here to support you throughout the entire process, from selection to installation."
    },
    {
      icon: CreditCard,
      title: "Flexible Payment",
      description: "Pay in easy instalments or take advantage of our Buy Now, Pay Later option."
    }
  ];

  const testimonials = [
    {
      name: "Sarah Thompson",
      content: "The whole process was so straightforward during a very difficult time. The memorial arrived exactly as promised and looks beautiful.",
      rating: 5
    },
    {
      name: "David Mitchell",
      content: "Outstanding quality and service. The installation guide made it simple to set up ourselves. Highly recommend.",
      rating: 5
    },
    {
      name: "Maria Rodriguez", 
      content: "Beautiful craftsmanship and fast delivery. The team was incredibly helpful and understanding throughout.",
      rating: 5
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
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-collection-title">
              Premium Memorial Design <span className="text-primary">Collection</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Explore timeless designs, ready to be personalised and delivered within days.
            </p>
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
          <div className="relative">
            {isLoading ? (
              <div className="flex gap-6 pb-4">
                {[...Array(3)].map((_, index) => (
                  <div 
                    key={index}
                    className="flex-shrink-0 w-80 bg-card border border-border rounded-lg animate-pulse"
                    style={{ minHeight: "520px" }}
                  >
                    <div className="bg-muted h-64 rounded-t-lg"></div>
                    <div className="p-6 space-y-4">
                      <div className="bg-muted h-6 rounded"></div>
                      <div className="bg-muted h-4 rounded w-3/4"></div>
                      <div className="bg-muted h-4 rounded w-1/2"></div>
                      <div className="flex justify-between items-center mt-8">
                        <div className="bg-muted h-8 w-20 rounded"></div>
                        <div className="bg-muted h-10 w-28 rounded"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredDesigns.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-lg">No designs found for the selected category.</p>
              </div>
            ) : (
              <div 
                className="flex overflow-x-auto design-scroll pb-4 gap-6" 
                style={{ scrollSnapType: "x mandatory" }}
                data-testid="design-gallery"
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
                      src={design.imageUrl}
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
                        {design.name}
                      </h4>
                      <p className="text-muted-foreground mb-4" data-testid={`text-design-description-${design.id}`}>
                        {design.description}
                      </p>
                      
                      {/* Empty space to match Catalog features section */}
                      <div className="mb-4">
                        <div className="min-h-[2rem]"></div>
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
            )}

            {/* Navigation Arrows - Only show when not loading and has designs */}
            {!isLoading && filteredDesigns.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-card border border-border shadow-lg hover:shadow-xl"
                  onClick={() => scrollDesigns("left")}
                  data-testid="button-scroll-left"
                >
                  <ChevronLeft className="text-muted-foreground" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-card border border-border shadow-lg hover:shadow-xl"
                  onClick={() => scrollDesigns("right")}
                  data-testid="button-scroll-right"
                >
                  <ChevronRight className="text-muted-foreground" />
                </Button>
              </>
            )}
          </div>

          {!isLoading && filteredDesigns.length > 0 && (
            <div className="text-center mt-8">
              <p className="text-muted-foreground mb-4">Use arrows to browse designs</p>
            </div>
          )}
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
                <p className="text-muted-foreground text-sm" data-testid="text-engraved-name-description">
                  Personal engraving directly on the granite base for a permanent tribute
                </p>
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
                  +R1,125
                </p>
                <p className="text-muted-foreground text-sm" data-testid="text-engraved-pillars-description">
                  Add elegant engraved pillars to enhance the memorial's presence and dignity
                </p>
              </CardContent>
            </Card>

            {/* Polished Back */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4">
                  <img 
                    src={PolishedBackImage}
                    alt="Polished back customisation"
                    className="w-full h-48 object-contain bg-granite-50 rounded-lg mx-auto"
                    data-testid="img-polished-back"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-polished-back-title">
                  Polished Back
                </h3>
                <p className="font-semibold text-primary mb-3" data-testid="text-polished-back-cost">
                  +R900
                </p>
                <p className="text-muted-foreground text-sm" data-testid="text-polished-back-description">
                  Professional polish finish on the back for a complete, refined appearance
                </p>
              </CardContent>
            </Card>

            {/* Professional Installation */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4">
                  <img 
                    src={InstallationImage}
                    alt="Professional installation service"
                    className="w-full h-48 object-contain bg-granite-50 rounded-lg mx-auto"
                    data-testid="img-installation"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="text-installation-title">
                  Professional Installation
                </h3>
                <p className="font-semibold text-primary mb-3" data-testid="text-installation-cost">
                  +R2,500
                </p>
                <p className="text-muted-foreground text-sm" data-testid="text-installation-description">
                  Expert installation service by our professional team for perfect placement
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Problems & Solutions */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left side - Problems & Solutions */}
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-8" data-testid="text-problems-title">
                  The memorial process doesn't have to be overwhelming
                </h2>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mt-1">
                      <X className="w-4 h-4 text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-2" data-testid="text-problem-1">
                        Complicated buying process with multiple visits
                      </h3>
                      <p className="text-muted-foreground" data-testid="text-solution-1">
                        We bring the showroom to you with our simple online selection and door-to-door delivery
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mt-1">
                      <X className="w-4 h-4 text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-2" data-testid="text-problem-2">
                        Months of waiting during an emotional time
                      </h3>
                      <p className="text-muted-foreground" data-testid="text-solution-2">
                        Your memorial arrives within 7-10 days, so you can focus on healing, not waiting
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mt-1">
                      <X className="w-4 h-4 text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-2" data-testid="text-problem-3">
                        Hidden costs and confusing pricing
                      </h3>
                      <p className="text-muted-foreground" data-testid="text-solution-3">
                        Clear, upfront pricing with no surprises - everything included in your quote
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mt-1">
                      <X className="w-4 h-4 text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-2" data-testid="text-problem-4">
                        Difficult installation requiring professionals
                      </h3>
                      <p className="text-muted-foreground" data-testid="text-solution-4">
                        Simple self-installation with included materials, guide, and video tutorial
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Right side - Image */}
              <div className="relative">
                <img 
                  src={problemsSolutionsImage}
                  alt="Memorial installation made simple"
                  className="w-full h-auto rounded-xl shadow-lg"
                  data-testid="img-problems-solutions"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="services" className="py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-how-it-works-title">
              How It Works
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Four simple steps to honour your loved one with a beautiful memorial
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary text-primary-foreground w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4" data-testid="step-number-1">
                1
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3" data-testid="text-step-1-title">
                Choose Your Design
              </h3>
              <p className="text-muted-foreground" data-testid="text-step-1-description">
                Browse our collection of 14 premium granite memorials and select the perfect tribute
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary text-primary-foreground w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4" data-testid="step-number-2">
                2
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3" data-testid="text-step-2-title">
                Personalise Details
              </h3>
              <p className="text-muted-foreground" data-testid="text-step-2-description">
                Add names, dates, messages, and optional upgrades like engraving or photo plaques
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary text-primary-foreground w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4" data-testid="step-number-3">
                3
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3" data-testid="text-step-3-title">
                Fast Delivery
              </h3>
              <p className="text-muted-foreground" data-testid="text-step-3-description">
                Your memorial is crafted and delivered to your door within 7-10 days nationwide
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary text-primary-foreground w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4" data-testid="step-number-4">
                4
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3" data-testid="text-step-4-title">
                Simple Installation
              </h3>
              <p className="text-muted-foreground" data-testid="text-step-4-description">
                Install yourself with our guide and materials, or choose professional installation
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-services-title">
              Why Choose Deliver to Your Door Memorials
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We make the memorial process simple, affordable, and stress-free during your time of need
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card key={index} className="text-center group hover:shadow-lg transition-shadow" data-testid={`card-service-${index}`}>
                <CardContent className="p-6">
                  <div className="bg-primary/10 text-primary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <service.icon size={32} />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3" data-testid={`text-service-title-${index}`}>
                    {service.title}
                  </h3>
                  <p className="text-muted-foreground" data-testid={`text-service-description-${index}`}>
                    {service.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-testimonials-title">
              What Families Say
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Trusted by thousands of families across South Africa during their most important moments
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="text-center" data-testid={`card-testimonial-${index}`}>
                <CardContent className="p-6">
                  <div className="flex justify-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <span key={i} className="text-yellow-400 text-lg">⭐</span>
                    ))}
                  </div>
                  <Quote className="text-muted-foreground mx-auto mb-4" size={32} />
                  <p className="text-muted-foreground mb-4 italic" data-testid={`text-testimonial-content-${index}`}>
                    "{testimonial.content}"
                  </p>
                  <p className="font-semibold text-foreground" data-testid={`text-testimonial-name-${index}`}>
                    {testimonial.name}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-faq-title">
              Frequently Asked Questions
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Get answers to common questions about our memorial services
            </p>
          </div>
          
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-4">
              <AccordionItem value="item-1" className="border border-border rounded-lg px-6">
                <AccordionTrigger className="text-left font-semibold" data-testid="button-faq-1">
                  How long does delivery take?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground" data-testid="text-faq-answer-1">
                  We deliver nationwide within 7-10 days from order confirmation. This includes manufacturing, quality checks, and shipping to your door.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="item-2" className="border border-border rounded-lg px-6">
                <AccordionTrigger className="text-left font-semibold" data-testid="button-faq-2">
                  Is installation really that simple?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground" data-testid="text-faq-answer-2">
                  Yes! Every memorial comes with all necessary materials, a detailed step-by-step guide, and a video tutorial. Most families complete installation in under 2 hours. Professional installation is also available for R2,500.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="item-3" className="border border-border rounded-lg px-6">
                <AccordionTrigger className="text-left font-semibold" data-testid="button-faq-3">
                  What's included in the price?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground" data-testid="text-faq-answer-3">
                  Your memorial includes the granite headstone, all installation materials, detailed instructions, video tutorial, and nationwide delivery. The only additional costs are optional upgrades you choose.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="item-4" className="border border-border rounded-lg px-6">
                <AccordionTrigger className="text-left font-semibold" data-testid="button-faq-4">
                  What if I need changes after ordering?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground" data-testid="text-faq-answer-4">
                  You can make changes to your order within 24 hours of placing it. After that, we begin manufacturing. Our support team is here to help with any concerns throughout the process.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="item-5" className="border border-border rounded-lg px-6">
                <AccordionTrigger className="text-left font-semibold" data-testid="button-faq-5">
                  Do you offer payment plans?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground" data-testid="text-faq-answer-5">
                  Yes, we offer flexible payment options including instalments and Buy Now, Pay Later options to make this difficult time more manageable financially.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
          
          <div className="text-center mt-12">
            <Link href="/catalog">
              <Button className="bg-primary hover:bg-green-700 text-primary-foreground px-8 py-4 text-lg font-semibold" data-testid="button-start-process">
                Start Your Memorial Process Today
                <ChevronRight className="ml-2" size={20} />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}