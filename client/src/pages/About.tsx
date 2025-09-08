import { Card, CardContent } from "@/components/ui/card";
import { Heart, Users, Award, Clock, Shield, Hammer } from "lucide-react";

export default function About() {
  const values = [
    {
      icon: Heart,
      title: "Compassion",
      description: "We understand the importance of creating meaningful memorials with empathy and care."
    },
    {
      icon: Award,
      title: "Quality",
      description: "Using only the finest materials and craftsmanship for memorials that last generations."
    },
    {
      icon: Shield,
      title: "Integrity",
      description: "Honest, transparent service that honors both your loved one and your trust in us."
    },
    {
      icon: Users,
      title: "Family",
      description: "Treating every family with the respect and dignity they deserve during difficult times."
    }
  ];

  const milestones = [
    {
      year: "1995",
      title: "Foundation",
      description: "Elite Memorials founded with a commitment to exceptional memorial craftsmanship."
    },
    {
      year: "2000",
      title: "Expansion",
      description: "Expanded services to include custom engraving and personalized memorial designs."
    },
    {
      year: "2010",
      title: "Innovation",
      description: "Introduced modern design techniques while preserving traditional craftsmanship values."
    },
    {
      year: "2020",
      title: "Digital Platform",
      description: "Launched online design platform to better serve families across South Africa."
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-granite-50 to-background py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground font-serif mb-6">
              About <span className="text-primary">Elite Memorials</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              For over 25 years, we have been honored to help families create lasting memorials 
              that celebrate the lives and legacies of their loved ones. Our commitment to 
              excellence, compassion, and craftsmanship has made us a trusted name in memorial services.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-6" data-testid="text-story-title">
                Our Story
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Elite Memorials was founded in 1995 by master craftsman Johannes van der Merwe, 
                  who recognized the need for dignified, high-quality memorial services in South Africa. 
                  What began as a small family workshop in Johannesburg has grown into one of the 
                  country's most respected memorial companies.
                </p>
                <p>
                  Our founder's vision was simple: to create beautiful, lasting memorials that honor 
                  the memory of loved ones while providing families with compassionate, professional 
                  service during their time of need. This vision continues to guide everything we do today.
                </p>
                <p>
                  Today, Elite Memorials combines traditional stone-working techniques with modern 
                  technology to offer families a comprehensive range of memorial options. From classic 
                  designs to contemporary styles, each memorial is crafted with the same attention 
                  to detail and respect that has defined our company for over two decades.
                </p>
              </div>
            </div>
            
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
                alt="Elite Memorials workshop"
                className="rounded-lg shadow-lg w-full"
                data-testid="img-workshop"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-values-title">
              Our Values
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              These core values guide our work and define our commitment to every family we serve
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="text-center group hover:shadow-lg transition-shadow" data-testid={`card-value-${index}`}>
                <CardContent className="p-6">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                    <value.icon className="text-primary" size={32} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Company Timeline */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-timeline-title">
              Our Journey
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Key milestones in our commitment to serving families with excellence
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {milestones.map((milestone, index) => (
              <Card key={index} className="text-center" data-testid={`card-milestone-${index}`}>
                <CardContent className="p-6">
                  <div className="text-3xl font-bold text-primary mb-2">{milestone.year}</div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{milestone.title}</h3>
                  <p className="text-muted-foreground text-sm">{milestone.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Craftsmanship */}
      <section className="py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
                alt="Memorial craftsmanship"
                className="rounded-lg shadow-lg w-full"
                data-testid="img-craftsmanship"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg"></div>
            </div>
            
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-6" data-testid="text-craftsmanship-title">
                Master Craftsmanship
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Our team of skilled artisans brings decades of experience to every memorial we create. 
                  Using time-honored techniques passed down through generations, combined with modern 
                  precision tools, we ensure that each memorial meets our exacting standards.
                </p>
                <p>
                  From selecting the finest granite to hand-finishing intricate details, every step 
                  of our process is guided by a commitment to excellence. We believe that the quality 
                  of our work reflects the love and respect families have for their departed loved ones.
                </p>
              </div>
              
              <div className="mt-8 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Hammer className="text-primary" size={24} />
                  </div>
                  <div className="text-2xl font-bold text-primary">25+</div>
                  <div className="text-sm text-muted-foreground">Years Experience</div>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Users className="text-primary" size={24} />
                  </div>
                  <div className="text-2xl font-bold text-primary">1000+</div>
                  <div className="text-sm text-muted-foreground">Families Served</div>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Clock className="text-primary" size={24} />
                  </div>
                  <div className="text-2xl font-bold text-primary">100%</div>
                  <div className="text-sm text-muted-foreground">Quality Guarantee</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Call to Action */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold font-serif mb-4" data-testid="text-contact-cta-title">
            We're Here to Help
          </h2>
          <p className="text-lg mb-8 max-w-2xl mx-auto opacity-90">
            Our compassionate team is ready to guide you through creating a beautiful memorial 
            that honors your loved one's memory. Contact us for a consultation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="tel:+27111234567" className="inline-block">
              <button className="bg-white text-primary hover:bg-gray-100 px-8 py-3 rounded-md font-medium transition-colors" data-testid="button-call-now">
                Call Us: +27 11 123 4567
              </button>
            </a>
            <a href="mailto:info@elitememorials.co.za" className="inline-block">
              <button className="border border-white text-white hover:bg-white hover:text-primary px-8 py-3 rounded-md font-medium transition-colors" data-testid="button-email-us">
                Email: info@elitememorials.co.za
              </button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}