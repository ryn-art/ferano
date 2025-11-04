import { Link } from "wouter";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useBranding } from "@/contexts/BrandingContext";
import { useCart } from "@/contexts/CartContext";

export default function Header() {
  const navItems: Array<{ href: string; label: string }> = [];
  const { branding } = useBranding();
  const { itemCount } = useCart();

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
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative" data-testid="button-cart">
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <Badge 
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-primary text-primary-foreground"
                    data-testid="badge-cart-count"
                  >
                    {itemCount}
                  </Badge>
                )}
              </Button>
            </Link>
            <LanguageSelector />
          </div>

          {/* Mobile Navigation */}
          <div className="flex items-center space-x-2 md:hidden">
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative" data-testid="button-cart-mobile">
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <Badge 
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-primary text-primary-foreground"
                    data-testid="badge-cart-count-mobile"
                  >
                    {itemCount}
                  </Badge>
                )}
              </Button>
            </Link>
            <LanguageSelector />
          </div>
        </div>
      </div>
    </header>
  );
}
