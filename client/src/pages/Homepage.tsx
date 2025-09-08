import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Heart, Shield, Clock, Users, Award, CheckCircle } from "lucide-react";

export default function Homepage() {
  const featuredDesigns = [
    {
      id: "EL001",
      name: "Classic Heritage",
      imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      category: "Traditional"
    },
    {
      id: "EL002", 
      name: "Modern Elegance",
      imageUrl: "https://images.unsplash.com/photo-1573855619003-97b4799dcd8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      category: "Modern"
    },
    {
      id: "EL014",
      name: "Infinite Memory", 
      imageUrl: "https://images.unsplash.com/photo-1578068319437-88c0066fa2e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      category: "Custom"
    }
  ];

  const services = [
    {
      icon: Heart,
      title: "Custom Memorial Design",
      description: "Personalized tombstones crafted with care and attention to detail"
    },
    {
      icon: Shield,
      title: "Premium Materials",
      description: "Only the finest granite and materials for lasting memorials"
    },
    {
      icon: Clock,
      title: "Expert Craftsmanship",
      description: "Over 25 years of experience in memorial artistry"
    },
    {
      icon: Users,
      title: "Family Support",
      description: "Compassionate guidance through the design process"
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
            <h1 className="text-5xl md:text-6xl font-bold text-foreground font-serif mb-6">
              Honoring Lives with 
              <span className="text-primary"> Timeless Elegance</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
              For over 25 years, Elite Memorials has been crafting beautiful, dignified memorials 
              that celebrate the lives of your loved ones. Our premium collection combines traditional 
              craftsmanship with modern design to create lasting tributes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <Link href="/catalog">
                <Button className="bg-primary hover:bg-gold-600 text-primary-foreground px-8 py-4 text-lg" data-testid="button-view-catalog">
                  View Our Catalog
                  <ChevronRight className="ml-2" size={20} />
                </Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" className="border-border hover:bg-accent text-foreground px-8 py-4 text-lg" data-testid="button-learn-more">
                  Learn About Us
                </Button>
              </Link>
            </div>
            
            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Award className="text-primary" size={20} />
                <span>25+ Years Experience</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="text-primary" size={20} />
                <span>Lifetime Warranty</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="text-primary" size={20} />
                <span>1000+ Families Served</span>
              </div>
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
          
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {featuredDesigns.map((design) => (
              <Card key={design.id} className="group hover:shadow-lg transition-shadow duration-300" data-testid={`card-featured-${design.id}`}>
                <div className="relative overflow-hidden rounded-t-lg">
                  <img 
                    src={design.imageUrl}
                    alt={design.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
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
                    <Button variant="outline" className="w-full" data-testid={`button-view-${design.id}`}>
                      View Design
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="text-center">
            <Link href="/catalog">
              <Button className="bg-primary hover:bg-gold-600 text-primary-foreground px-8 py-3" data-testid="button-view-all-designs">
                View All 14 Designs
                <ChevronRight className="ml-2" size={18} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-services-title">
              Our Services
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Comprehensive memorial services designed to honor your loved ones with dignity and respect
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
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

      {/* Why Choose Us */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-6" data-testid="text-why-choose-title">
                Why Choose Elite Memorials?
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                We understand that choosing a memorial is deeply personal. That's why we're committed 
                to providing exceptional quality, compassionate service, and lasting memorials that 
                truly honor your loved one's memory.
              </p>
              
              <div className="space-y-4">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3" data-testid={`feature-${index}`}>
                    <CheckCircle className="text-primary flex-shrink-0" size={20} />
                    <span className="text-foreground">{feature}</span>
                  </div>
                ))}
              </div>
              
              <div className="mt-8">
                <Link href="/about">
                  <Button className="bg-primary hover:bg-gold-600 text-primary-foreground px-6 py-3" data-testid="button-learn-more-about">
                    Learn More About Us
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
                alt="Elite Memorials craftsmanship"
                className="rounded-lg shadow-lg w-full"
                data-testid="img-craftsmanship"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-r from-granite-800 to-granite-700 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold font-serif mb-4" data-testid="text-cta-title">
            Ready to Create a Lasting Memorial?
          </h2>
          <p className="text-granite-200 text-lg mb-8 max-w-2xl mx-auto">
            Our team is here to guide you through every step of creating a beautiful memorial 
            that celebrates your loved one's life and legacy.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/catalog">
              <Button className="bg-primary hover:bg-gold-600 text-primary-foreground px-8 py-3" data-testid="button-start-design">
                Start Designing
                <ChevronRight className="ml-2" size={18} />
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-granite-800 px-8 py-3" data-testid="button-contact-us">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}