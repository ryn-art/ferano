import { Link } from "wouter";
import { Menu } from "lucide-react";
import eliteMemorialsLogo from "@assets/Elite Memorials Logo_1758895203394.png";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LanguageSelector } from "@/components/LanguageSelector";

export default function Header() {
  const navItems: Array<{ href: string; label: string }> = [];

  return (
    <header className="bg-card border-b border-border shadow-sm" data-testid="header">
      <div className="container mx-auto px-2 md:px-4 py-2 md:py-4">
        <div className="flex items-center justify-between">
          <Link href="/" data-testid="link-home">
            <div className="flex items-center cursor-pointer">
              <img 
                src={eliteMemorialsLogo} 
                alt="Elite Memorials Logo" 
                className="w-32 h-24 object-contain"
              />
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
          <div className="flex items-center space-x-4 md:hidden">
            <LanguageSelector />
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                  <Menu className="text-foreground text-xl" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <div className="flex flex-col space-y-6 mt-8">
                  <nav className="flex flex-col space-y-6">
                    {navItems.map((item) => (
                      <Link key={item.href} href={item.href} data-testid={`link-mobile-${item.label.toLowerCase()}`}>
                        <span className="text-foreground hover:text-primary transition-colors text-lg cursor-pointer">
                          {item.label}
                        </span>
                      </Link>
                    ))}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
