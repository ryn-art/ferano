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
  const handleSectionNavigation = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems = [
    { href: "/", label: "Home", isLink: true },
    { sectionId: "select-design", label: "Select Design", isLink: false },
    { sectionId: "customisation-options", label: "Customisation", isLink: false },
    { sectionId: "how-it-works", label: "How it Works", isLink: false },
    { sectionId: "testimonials", label: "Testimonials", isLink: false },
    { sectionId: "faq", label: "FAQ's", isLink: false },
    { href: "/contact", label: "Contact", isLink: true },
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
            {navItems.map((item, index) => (
              item.isLink ? (
                <Link key={`nav-${index}`} href={item.href!} data-testid={`link-${item.label.toLowerCase()}`}>
                  <span className="text-foreground hover:text-primary transition-colors cursor-pointer">
                    {item.label}
                  </span>
                </Link>
              ) : (
                <button
                  key={`nav-${index}`}
                  onClick={() => handleSectionNavigation(item.sectionId!)}
                  className="text-foreground hover:text-primary transition-colors cursor-pointer"
                  data-testid={`link-${item.label.toLowerCase()}`}
                >
                  {item.label}
                </button>
              )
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
                {navItems.map((item, index) => (
                  item.isLink ? (
                    <Link key={`mobile-nav-${index}`} href={item.href!} data-testid={`link-mobile-${item.label.toLowerCase()}`}>
                      <span className="text-foreground hover:text-primary transition-colors text-lg cursor-pointer">
                        {item.label}
                      </span>
                    </Link>
                  ) : (
                    <button
                      key={`mobile-nav-${index}`}
                      onClick={() => handleSectionNavigation(item.sectionId!)}
                      className="text-foreground hover:text-primary transition-colors text-lg cursor-pointer text-left"
                      data-testid={`link-mobile-${item.label.toLowerCase()}`}
                    >
                      {item.label}
                    </button>
                  )
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
