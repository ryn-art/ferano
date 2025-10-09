import { Link } from "wouter";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useBranding } from "@/contexts/BrandingContext";

export default function Header() {
  const navItems: Array<{ href: string; label: string }> = [];
  const { branding } = useBranding();

  // Use supplier branding if available, otherwise show generic text
  const supplierName = branding?.supplierName || "Memorial Services";
  const hasLogo = !!branding?.logoUrl;

  return (
    <header className="bg-card border-b border-border shadow-sm" data-testid="header">
      <div className="container mx-auto px-2 md:px-4 py-2 md:py-4">
        <div className="flex items-center justify-between">
          <Link href="/" data-testid="link-home">
            <div className="flex items-center cursor-pointer">
              {hasLogo ? (
                <img 
                  src={branding.logoUrl!} 
                  alt={`${supplierName} Logo`} 
                  className="w-32 h-24 object-contain"
                  data-testid="img-logo"
                />
              ) : (
                <div className="text-2xl font-bold text-primary" data-testid="text-logo">
                  {supplierName}
                </div>
              )}
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <nav className="flex items-center space-x-8">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} data-testid={`link-${item.label.toLowerCase()}`}>
                  <span className="text-foreground hover:text-primary transition-colors cursor-pointer">
                    {item.label}
                  </span>
                </Link>
              ))}
            </nav>
            <LanguageSelector />
          </div>

          {/* Mobile Navigation */}
          <div className="flex items-center md:hidden">
            <LanguageSelector />
          </div>
        </div>
      </div>
    </header>
  );
}
