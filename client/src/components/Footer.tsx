import { Church, Facebook, Instagram, Twitter, Phone, Mail, MapPin } from "lucide-react";

export default function Footer() {
  const services = [
    "Custom Tombstones",
    "Memorial Plaques",
    "Engraving Services",
    "Installation",
    "Restoration"
  ];

  const support = [
    "Design Consultation",
    "Order Status",
    "Care Instructions",
    "Warranty",
    "FAQ"
  ];

  return (
    <footer className="bg-granite-800 text-granite-100 py-12" data-testid="footer">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Church className="text-primary-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-bold font-serif">Elite Memorials</h3>
              </div>
            </div>
            <p className="text-granite-300 mb-4">
              Crafting beautiful memorials with dignity, respect, and unmatched quality since 1995.
            </p>
            <div className="flex space-x-4">
              <Facebook className="text-granite-300 hover:text-primary cursor-pointer" size={20} data-testid="link-facebook" />
              <Instagram className="text-granite-300 hover:text-primary cursor-pointer" size={20} data-testid="link-instagram" />
              <Twitter className="text-granite-300 hover:text-primary cursor-pointer" size={20} data-testid="link-twitter" />
            </div>
          </div>
          
          {/* Services */}
          <div>
            <h4 className="font-semibold mb-4" data-testid="text-services-title">Our Services</h4>
            <ul className="space-y-2 text-granite-300">
              {services.map((service, index) => (
                <li key={index}>
                  <a href="#" className="hover:text-primary transition-colors" data-testid={`link-service-${index}`}>
                    {service}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4" data-testid="text-support-title">Support</h4>
            <ul className="space-y-2 text-granite-300">
              {support.map((item, index) => (
                <li key={index}>
                  <a href="#" className="hover:text-primary transition-colors" data-testid={`link-support-${index}`}>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4" data-testid="text-contact-title">Contact Us</h4>
            <div className="space-y-3 text-granite-300">
              <div className="flex items-center space-x-2">
                <Phone className="text-primary" size={16} />
                <span data-testid="text-phone">078 095 5187</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="text-primary" size={16} />
                <span data-testid="text-email">info@elitememorials.co.za</span>
              </div>
              <div className="flex items-start space-x-2">
                <MapPin className="text-primary mt-1" size={16} />
                <span data-testid="text-address">
                  7 Bantjes Road, City Deep<br />
                  Johannesburg, South Africa
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <hr className="border-granite-700 my-8" />
        
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-granite-400 text-sm" data-testid="text-copyright">
            © 2024 Elite Memorials. All rights reserved.
          </p>
          <div className="flex space-x-6 text-sm text-granite-400 mt-4 md:mt-0">
            <a href="#" className="hover:text-primary transition-colors" data-testid="link-privacy">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-primary transition-colors" data-testid="link-terms">
              Terms of Service
            </a>
            <a href="#" className="hover:text-primary transition-colors" data-testid="link-cookies">
              Cookie Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
