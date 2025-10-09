import { Facebook, Instagram, Twitter, Phone, Mail, MapPin } from "lucide-react";
import eliteMemorialsFooterLogo from "@assets/Untitled design (7)_1758895351481.png";
import { useBranding } from "@/contexts/BrandingContext";

export default function Footer() {
  const { branding } = useBranding();

  // Use supplier branding if available, otherwise use defaults
  const logoSrc = branding?.logoUrl || eliteMemorialsFooterLogo;
  const logoAlt = branding?.supplierName ? `${branding.supplierName} Logo` : "Elite Memorials Logo";
  const contactPhone = branding?.contactPhone || "078 095 5187";
  const contactEmail = branding?.contactEmail || "info@elitememorials.co.za";
  const contactAddress = branding?.contactAddress || "7 Bantjes Road, City Deep\nJohannesburg, South Africa";
  const companyName = branding?.supplierName || "Elite Memorials";

  return (
    <footer className="bg-granite-800 text-granite-100 py-8 md:py-12" data-testid="footer">
      <div className="container mx-auto px-2 md:px-4">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <img 
                src={logoSrc} 
                alt={logoAlt} 
                className="object-contain" 
                style={{width: '139px', height: '130px'}}
                data-testid="img-footer-logo"
              />
            </div>
            <p className="text-granite-300 mb-4">Crafting beautiful memorials with dignity, respect, and unmatched quality.</p>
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
