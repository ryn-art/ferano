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
import { useState } from "react";
import problemImage from "@assets/image_1758013400606.png";
import solutionImage from "@assets/ChatGPT Image Sep 16, 2025, 12_03_26 PM_1758017025129.png";

export default function Homepage() {
  const { isOpen, imageSrc, imageAlt, openModal, closeModal } = useImageModal();
  const [currentDesignIndex, setCurrentDesignIndex] = useState(0);

  const allDesigns = [
    { id: "EL001", name: "Classic Elegance", imageUrl: designImages.EL001, category: "Traditional" },
    { id: "EL002", name: "African Legacy", imageUrl: designImages.EL002, category: "Traditional" },
    { id: "EL003", name: "Eternal Rest", imageUrl: designImages.EL003, category: "Traditional" },
    { id: "EL004", name: "Sacred Heart", imageUrl: designImages.EL004, category: "Traditional" },
    { id: "EL005", name: "Divine Grace", imageUrl: designImages.EL005, category: "Traditional" },
    { id: "EL006", name: "Memorial Cross", imageUrl: designImages.EL006, category: "Traditional" },
    { id: "EL007", name: "Angel's Wing", imageUrl: designImages.EL007, category: "Modern" },
    { id: "EL008", name: "Rose Garden", imageUrl: designImages.EL008, category: "Modern" },
    { id: "EL009", name: "Peaceful Rest", imageUrl: designImages.EL009, category: "Modern" },
    { id: "EL010", name: "Heritage Stone", imageUrl: designImages.EL010, category: "Traditional" },
    { id: "EL011", name: "Sacred Hands", imageUrl: designImages.EL011, category: "Traditional" },
    { id: "EL012", name: "Beloved Memory", imageUrl: designImages.EL012, category: "Modern" },
    { id: "EL013", name: "Family Legacy", imageUrl: designImages.EL013, category: "Modern" },
    { id: "EL014", name: "Garden of Memory", imageUrl: designImages.EL014, category: "Modern" }
  ];

  const featuredDesigns = allDesigns.slice(currentDesignIndex, currentDesignIndex + 3);

  const nextDesigns = () => {
    setCurrentDesignIndex((prev) => {
      const next = prev + 3;
      return next >= allDesigns.length ? 0 : next;
    });
  };

  const prevDesigns = () => {
    setCurrentDesignIndex((prev) => {
      const previous = prev - 3;
      return previous < 0 ? Math.max(0, allDesigns.length - 3) : previous;
    });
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
      <section className="bg-gradient-to-b from-granite-50 via-background to-granite-50 py-20">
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
            
            <h1 className="text-5xl md:text-6xl font-bold text-foreground font-serif mb-6">
              A beautiful granite memorial
              <span className="text-primary"> delivered to your door</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-6 max-w-3xl mx-auto leading-relaxed">
              Honour your loved one with a lasting tribute in just 7–10 days – simple, 
              affordable, and stress-free.
            </p>
            <p className="text-lg text-muted-foreground mb-8 max-w-3xl mx-auto">
              Choose a design, add details, and receive everything you need to 
              install it yourself. Prefer help? We can install it for you at additional fee.
            </p>
            
            {/* Call to Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/catalog">
                <Button className="bg-primary hover:bg-green-700 text-primary-foreground px-8 py-3" data-testid="button-start-order">
                  Start Your Order
                </Button>
              </Link>
              <Button 
                variant="outline" 
                className="border-border hover:bg-accent text-foreground px-8 py-3"
                onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
                data-testid="button-learn-how"
              >
                Learn How It Works
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Designs */}
      <section className="py-16 bg-card">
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
            {/* Navigation Arrows */}
            <Button
              size="icon"
              className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-10 bg-primary hover:bg-green-700 text-primary-foreground shadow-lg w-8 h-8 md:w-10 md:h-10"
              onClick={prevDesigns}
              data-testid="button-prev-designs"
            >
              <ChevronLeft className="h-3 w-3 md:h-4 md:w-4" />
            </Button>
            
            <Button
              size="icon"
              className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-10 bg-primary hover:bg-green-700 text-primary-foreground shadow-lg w-8 h-8 md:w-10 md:h-10"
              onClick={nextDesigns}
              data-testid="button-next-designs"
            >
              <ChevronRight className="h-3 w-3 md:h-4 md:w-4" />
            </Button>
            
            <div className="grid md:grid-cols-3 gap-8 mb-8">
              {featuredDesigns.map((design) => (
                <Card key={design.id} className="group hover:shadow-lg transition-shadow duration-300" data-testid={`card-featured-${design.id}`}>
                  <div className="relative overflow-hidden rounded-t-lg">
                    <img 
                      src={design.imageUrl}
                      alt={design.name}
                      className="w-full h-48 object-contain bg-granite-50 group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                      onClick={() => openModal(design.imageUrl, design.name)}
                    />
                    <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
                      {design.id}
                    </Badge>
                    <Badge className="absolute top-4 right-4 bg-card/90 text-foreground">
                      {design.category}
                    </Badge>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold text-foreground mb-2">{design.name}</h3>
                    <p className="text-muted-foreground mb-4">Premium memorial design with timeless appeal</p>
                    <Link href="/catalog">
                      <Button className="bg-primary hover:bg-green-700 text-primary-foreground w-full" data-testid={`button-view-${design.id}`}>
                        View Design
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            {/* Dots Indicator */}
            <div className="flex justify-center gap-2 mb-4">
              {Array.from({ length: Math.ceil(allDesigns.length / 3) }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentDesignIndex(index * 3)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    Math.floor(currentDesignIndex / 3) === index
                      ? 'bg-primary'
                      : 'bg-muted-foreground/30'
                  }`}
                  data-testid={`dot-indicator-${index}`}
                />
              ))}
            </div>
          </div>
          
          <div className="text-center">
            <Link href="/catalog">
              <Button className="bg-primary hover:bg-green-700 text-primary-foreground px-8 py-3" data-testid="button-view-all-designs">
                View All 14 Designs
                <ChevronRight className="ml-2" size={18} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Problem & Solution Section */}
      <section className="py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-problem-solution-title">
              Finding the right tombstone is overwhelming
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We simplify the process for your peace of mind.
            </p>
          </div>
          
          {/* Column Headers */}
          <div className="grid lg:grid-cols-2 gap-12 mb-8">
            <div className="text-center">
              <h3 className="text-2xl font-semibold text-foreground mb-4" data-testid="text-problem-title">
                Problem
              </h3>
              <div className="max-w-sm mx-auto">
                <div className="rounded-lg shadow-lg overflow-hidden" data-testid="img-problem">
                  <img 
                    src={problemImage} 
                    alt="Cemetery with many different tombstone styles showing overwhelming choices"
                    className="w-full h-48 object-cover"
                  />
                  <div className="bg-gradient-to-br from-granite-100 to-granite-200 p-3">
                    <p className="text-xs text-muted-foreground text-center">Too many choices and high prices</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-semibold text-primary mb-4" data-testid="text-solution-title">
                Solution
              </h3>
              <div className="max-w-sm mx-auto">
                <div className="rounded-lg shadow-lg overflow-hidden" data-testid="img-solution">
                  <img 
                    src={solutionImage} 
                    alt="Beautiful personalized memorial stone with photo and elegant floral design"
                    className="w-full h-48 object-cover"
                  />
                  <div className="bg-gradient-to-br from-primary/10 to-primary/20 p-3">
                    <p className="text-xs text-muted-foreground text-center">Beautiful, personalized memorials delivered to your door</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Problem-Solution Pairs */}
          <div className="space-y-8 max-w-6xl mx-auto">
            
            {/* Pair 1 */}
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="flex items-start gap-3 text-left" data-testid="problem-item-1">
                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <X className="text-red-600" size={14} />
                </div>
                <span className="text-foreground">Cash payouts get spent elsewhere, leaving no memorial.</span>
              </div>
              <div className="flex items-start gap-3" data-testid="solution-item-1">
                <CheckCircle className="text-primary flex-shrink-0 mt-1" size={16} />
                <span className="text-foreground">We turn your payout into a ready-to-install tombstone.</span>
              </div>
            </div>
            
            {/* Pair 2 */}
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="flex items-start gap-3 text-left" data-testid="problem-item-2">
                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <X className="text-red-600" size={14} />
                </div>
                <span className="text-foreground">Organising a tombstone feels overwhelming during grief.</span>
              </div>
              <div className="flex items-start gap-3" data-testid="solution-item-2">
                <CheckCircle className="text-primary flex-shrink-0 mt-1" size={16} />
                <span className="text-foreground">Order online or in-branch in minutes — we handle the rest.</span>
              </div>
            </div>
            
            {/* Pair 3 */}
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="flex items-start gap-3 text-left" data-testid="problem-item-3">
                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <X className="text-red-600" size={14} />
                </div>
                <span className="text-foreground">Traditional tombstones take months to complete.</span>
              </div>
              <div className="flex items-start gap-3" data-testid="solution-item-3">
                <CheckCircle className="text-primary flex-shrink-0 mt-1" size={16} />
                <span className="text-foreground">Our DIY memorials arrive in 7–10 days.</span>
              </div>
            </div>
            
            {/* Pair 4 */}
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="flex items-start gap-3 text-left" data-testid="problem-item-4">
                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <X className="text-red-600" size={14} />
                </div>
                <span className="text-foreground">Families worry installation is too hard or costly.</span>
              </div>
              <div className="flex items-start gap-3" data-testid="solution-item-4">
                <CheckCircle className="text-primary flex-shrink-0 mt-1" size={16} />
                <span className="text-foreground">Simple guide and video included — or choose pro installation.</span>
              </div>
            </div>
            
          </div>
        </div>
      </section>

      {/* Built to Make It Easy Section */}
      <section className="py-16 bg-background">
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
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-how-it-works-title">
              How It Works
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center" data-testid="step-1">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Grid3x3 className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Choose a design</h3>
              <p className="text-muted-foreground">Select from our catalogue of memorial styles.</p>
            </div>
            
            <div className="text-center" data-testid="step-2">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Edit className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Personalise & order</h3>
              <p className="text-muted-foreground">Add details, apply your policy coupon, and confirm your order.</p>
            </div>
            
            <div className="text-center" data-testid="step-3">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="text-primary" size={40} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Receive & install</h3>
              <p className="text-muted-foreground">Delivered in 7–10 days with full instructions (DIY or professional installation option).</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials and Case Studies Section */}
      <section className="py-16 bg-granite-50">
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
      <section className="py-16 bg-background">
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
              
              <AccordionItem value="customization" data-testid="faq-customization">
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
      <section className="py-20 bg-gradient-to-r from-granite-800 to-granite-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold font-serif mb-8" data-testid="text-cta-title">
            Create a lasting tribute today.
          </h2>
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-8">
            <Link href="/catalog">
              <Button className="bg-primary hover:bg-green-700 text-primary-foreground px-10 py-4 text-lg font-semibold" data-testid="button-start-order">
                Start Your Order
                <ChevronRight className="ml-2" size={20} />
              </Button>
            </Link>
            <Button 
              variant="outline" 
              className="border-white text-white hover:bg-white hover:text-granite-800 px-10 py-4 text-lg font-semibold" 
              onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
              data-testid="button-learn-how-works"
            >
              Learn How It Works
            </Button>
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