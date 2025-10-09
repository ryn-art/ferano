import { Facebook, Instagram, Twitter, Phone, Mail, MapPin } from "lucide-react";
import { useBranding } from "@/contexts/BrandingContext";

export default function Footer() {
  const { branding } = useBranding();

  // Use supplier branding if available, otherwise use defaults
  const hasLogo = !!branding?.logoUrl;
  const contactPhone = branding?.contactPhone || "078 095 5187";
  const contactEmail = branding?.contactEmail || "info@memorialservices.co.za";
  const contactAddress = branding?.contactAddress || "Memorial Services\nSouth Africa";
  const companyName = branding?.supplierName || "Memorial Services";
  const tagline = "Crafting beautiful memorials with dignity, respect, and unmatched quality.";

  return (
    <footer className="bg-granite-800 text-granite-100 py-8 md:py-12" data-testid="footer">
      <div className="container mx-auto px-2 md:px-4">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              {hasLogo ? (
                <img 
                  src={branding.logoUrl!} 
                  alt={`${companyName} Logo`} 
                  className="object-contain" 
                  style={{width: '139px', height: '130px'}}
                  data-testid="img-footer-logo"
                />
              ) : (
                <div className="text-3xl font-bold text-primary" data-testid="text-footer-logo">
                  {companyName}
                </div>
              )}
            </div>
            <p className="text-granite-300 mb-4">{tagline}</p>
            <div className="flex space-x-4">
              <Facebook className="text-granite-300 hover:text-primary cursor-pointer" size={20} data-testid="link-facebook" />
              <Instagram className="text-granite-300 hover:text-primary cursor-pointer" size={20} data-testid="link-instagram" />
              <Twitter className="text-granite-300 hover:text-primary cursor-pointer" size={20} data-testid="link-twitter" />
            </div>
          </div>
          
          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4" data-testid="text-contact-title">Contact Us</h4>
            <div className="space-y-3 text-granite-300">
              <div className="flex items-center space-x-2">
                <Phone className="text-primary" size={16} />
                <span data-testid="text-phone">{contactPhone}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="text-primary" size={16} />
                <span data-testid="text-email">{contactEmail}</span>
              </div>
              <div className="flex items-start space-x-2">
                <MapPin className="text-primary mt-1" size={16} />
                <span data-testid="text-address" style={{ whiteSpace: 'pre-line' }}>
                  {contactAddress}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <hr className="border-granite-700 my-8" />
        
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-granite-400 text-sm" data-testid="text-copyright">
            © 2024 {companyName}. All rights reserved.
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
            <a href="/supplier/login" className="hover:text-primary transition-colors" data-testid="link-supplier-login">
              Login
            </a>
            <a href="/admin/login" className="hover:text-primary transition-colors" data-testid="link-admin">
              Admin
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
