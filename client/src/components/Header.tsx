import { Link } from "wouter";
import { Menu } from "lucide-react";
import eliteMemorialsLogo from "@assets/Elite Memorials Logo_1758895203394.png";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Header() {
  const navItems = [
    { href: "/", label: "Home" },
    { href: "/#select-design", label: "Select Design" },
    { href: "/#customisation-options", label: "Customisation Options" },
    { href: "/#how-it-works", label: "How it Works" },
    { href: "/#testimonials", label: "Testimonials" },
    { href: "/#faq", label: "FAQ's" },
    { href: "/contact", label: "Contact" },
  ];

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
