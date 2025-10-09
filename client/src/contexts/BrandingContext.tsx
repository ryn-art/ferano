import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { SupplierBranding } from '@shared/schema';

export interface BrandingContextType {
  branding: SupplierBranding | null;
  isLoading: boolean;
  isError: boolean;
}

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

export interface BrandingProviderProps {
  children: ReactNode;
}

// Helper function to convert hex color to HSL format
function hexToHSL(hex: string): string {
  // Remove the # if present
  hex = hex.replace('#', '');
  
  // Convert hex to RGB
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  
  // Convert to HSL string format
  h = Math.round(h * 360);
  s = Math.round(s * 100);
  const lVal = Math.round(l * 100);
  
  return `${h} ${s}% ${lVal}%`;
}

export const BrandingProvider: React.FC<BrandingProviderProps> = ({ children }) => {
  const [appliedBranding, setAppliedBranding] = useState<SupplierBranding | null>(null);

  const { data: branding, isLoading, isError } = useQuery<SupplierBranding>({
    queryKey: ['/api/supplier-branding/current'],
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    // Always ensure we have default colors even if branding fails to load
    const root = document.documentElement;
    
    if (branding && (
      branding.id !== appliedBranding?.id ||
      branding.primaryColor !== appliedBranding?.primaryColor ||
      branding.secondaryColor !== appliedBranding?.secondaryColor ||
      branding.logoUrl !== appliedBranding?.logoUrl
    )) {
      setAppliedBranding(branding);
      
      // Convert hex colors to HSL and set the actual CSS variables that Tailwind uses
      const primaryHSL = hexToHSL(branding.primaryColor);
      const secondaryHSL = hexToHSL(branding.secondaryColor);
      
      root.style.setProperty('--primary', primaryHSL);
      root.style.setProperty('--primary-foreground', '0 0% 100%');
      root.style.setProperty('--secondary', secondaryHSL);
      root.style.setProperty('--secondary-foreground', '215 25% 27%');
      root.style.setProperty('--accent', primaryHSL);
      root.style.setProperty('--accent-foreground', '0 0% 100%');
      root.style.setProperty('--ring', primaryHSL);
      
      console.log(`Applied branding for: ${branding.supplierName} (Primary: ${primaryHSL}, Secondary: ${secondaryHSL})`);
    } else if (!branding && !appliedBranding) {
      // Set default colors if no branding is available
      const defaultPrimaryHSL = hexToHSL('#8B7355'); // Default granite brown
      const defaultSecondaryHSL = hexToHSL('#D4AF37'); // Default gold
      
      root.style.setProperty('--primary', defaultPrimaryHSL);
      root.style.setProperty('--primary-foreground', '0 0% 100%');
      root.style.setProperty('--secondary', defaultSecondaryHSL);
      root.style.setProperty('--secondary-foreground', '215 25% 27%');
      root.style.setProperty('--accent', defaultPrimaryHSL);
      root.style.setProperty('--accent-foreground', '0 0% 100%');
      root.style.setProperty('--ring', defaultPrimaryHSL);
      
      console.log('Applied default branding colors (no supplier branding available)');
    }
  }, [branding, appliedBranding]);

  return (
    <BrandingContext.Provider value={{ branding: appliedBranding, isLoading, isError }}>
      {children}
    </BrandingContext.Provider>
  );
};

export const useBranding = (): BrandingContextType => {
  const context = useContext(BrandingContext);
  if (context === undefined) {
    throw new Error('useBranding must be used within a BrandingProvider');
  }
  return context;
};
