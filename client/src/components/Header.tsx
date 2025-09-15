import { Link } from "wouter";
import { Menu } from "lucide-react";
import avbobLogo from "@assets/avbob logo_1757656306404.png";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Header() {
  const navItems = [
    { href: "/", label: "Home" },
    { href: "/catalog", label: "Designs" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header className="bg-card border-b border-border shadow-sm" data-testid="header">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" data-testid="link-home">
            <div className="flex items-center space-x-3 cursor-pointer">
              <img 
                src={avbobLogo} 
                alt="AVBOB Logo" 
                className="w-24 h-16 object-contain"
              />
              <div>
                <h1 className="text-2xl font-bold text-foreground font-serif">Deliver to Your Door Memorials</h1>
                <p className="text-sm text-muted-foreground">Premium Tombstone Designs</p>
              </div>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} data-testid={`link-${item.label.toLowerCase()}`}>
                <span className="text-foreground hover:text-primary transition-colors cursor-pointer">
                  {item.label}
                </span>
              </Link>
            ))}
          </nav>

          {/* Mobile Navigation */}
          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                <Menu className="text-foreground text-xl" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <nav className="flex flex-col space-y-6 mt-8">
                {navItems.map((item) => (
                  <Link key={item.href} href={item.href} data-testid={`link-mobile-${item.label.toLowerCase()}`}>
                    <span className="text-foreground hover:text-primary transition-colors text-lg cursor-pointer">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
