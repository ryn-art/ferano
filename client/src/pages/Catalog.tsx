import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";


export default function Catalog() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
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
    </div>
  );
}