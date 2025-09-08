import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { type TombstoneDesign } from "@shared/schema";
import { formatPrice } from "@/lib/pricing";

export default function Catalog() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: designs = [], isLoading } = useQuery<TombstoneDesign[]>({
    queryKey: ["/api/designs"],
  });

  const filteredDesigns = selectedCategory === "all" 
    ? designs 
    : designs.filter(design => design.category === selectedCategory);

  const categories = [
    { id: "all", label: "All Designs" },
    { id: "traditional", label: "Traditional" },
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
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-granite-50 to-background py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground font-serif mb-6">
            Memorial Design <span className="text-primary">Catalog</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Explore our complete collection of 14 premium tombstone designs, each crafted with the utmost care and attention to detail. 
            From traditional to contemporary styles, find the perfect memorial to honor your loved one.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={() => document.getElementById('designs')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-primary hover:bg-gold-600 text-primary-foreground px-8 py-3"
              data-testid="button-view-designs"
            >
              Browse Designs
            </Button>
            <Button 
              variant="outline" 
              className="border-border hover:bg-accent text-foreground px-8 py-3"
              onClick={() => setLocation('/contact')}
              data-testid="button-get-consultation"
            >
              Get Consultation
            </Button>
          </div>
        </div>
      </section>

      {/* Design Selection */}
      <section id="designs" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground font-serif mb-4" data-testid="text-collection-title">
              Premium Design Collection
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Each design in our collection represents years of craftsmanship and attention to detail. 
              Browse our complete range of premium tombstone designs.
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
            <div 
              className="flex overflow-x-auto design-scroll pb-4 gap-6" 
              style={{ scrollSnapType: "x mandatory" }}
              data-testid="design-gallery"
            >
              {filteredDesigns.map((design) => (
                <Card 
                  key={design.id}
                  className="flex-shrink-0 w-80 bg-card border border-border shadow-lg hover:shadow-xl transition-shadow"
                  style={{ scrollSnapAlign: "start" }}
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
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold text-foreground mb-2" data-testid={`text-design-name-${design.id}`}>
                      {design.name}
                    </h3>
                    <p className="text-muted-foreground mb-4" data-testid={`text-design-description-${design.id}`}>
                      {design.description}
                    </p>
                    
                    {/* Design Features */}
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-1">
                        {design.features.slice(0, 2).map((feature, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                        {design.features.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{design.features.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm text-muted-foreground">Starting from</span>
                        <div className="text-2xl font-bold text-primary" data-testid={`text-design-price-${design.id}`}>
                          {formatPrice(design.basePrice)}
                        </div>
                      </div>
                      <Button 
                        onClick={() => selectDesign(design.id)}
                        className="bg-primary hover:bg-gold-600 text-primary-foreground px-6 py-2"
                        data-testid={`button-select-${design.id}`}
                      >
                        Select Design
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Navigation Arrows */}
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
          </div>
        </div>
      </section>

      {/* Design Information */}
      <section className="py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-6" data-testid="text-customization-title">
                Personalization Options
              </h2>
              <p className="text-muted-foreground text-lg mb-6">
                Every memorial can be personalized with our premium customization options to create 
                a unique tribute that reflects your loved one's personality and legacy.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-foreground"><strong>Engraved Name on Base</strong> - Professional engraving service (+R1,250)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-foreground"><strong>Engraved Pillars</strong> - Decorative pillar engraving (+R1,350)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-foreground"><strong>Polished Back</strong> - Premium polished finish (+R1,750)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-foreground"><strong>Free Delivery</strong> - Professional installation included (R750)</span>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
                alt="Memorial customization options"
                className="rounded-lg shadow-lg w-full"
                data-testid="img-customization"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg"></div>
            </div>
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
            <a href="tel:+27111234567" className="inline-block">
              <Button 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-primary px-8 py-3"
                data-testid="button-call-now"
              >
                Call: +27 11 123 4567
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}