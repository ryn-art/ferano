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

// Convert hex color to HSL format (without hsl() wrapper, just values for CSS variables)
function hexToHSL(hex: string): string {
  hex = hex.replace('#', '');
  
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
    // Check if branding colors or logo have changed
    const hasChanged = branding && (
      !appliedBranding ||
      branding.id !== appliedBranding.id ||
      branding.primaryColor !== appliedBranding.primaryColor ||
      branding.secondaryColor !== appliedBranding.secondaryColor
    );
    
    if (hasChanged) {
      setAppliedBranding(branding);
      
      // Apply colors to CSS variables with hsl() wrapper
      const root = document.documentElement;
      const primaryHSL = hexToHSL(branding.primaryColor);
      const secondaryHSL = hexToHSL(branding.secondaryColor);
      
      root.style.setProperty('--primary', `hsl(${primaryHSL})`);
      root.style.setProperty('--secondary', `hsl(${secondaryHSL})`);
      root.style.setProperty('--accent', `hsl(${primaryHSL})`);
      root.style.setProperty('--ring', `hsl(${primaryHSL})`);
      
      console.log(`Applied branding: ${branding.supplierName} (Primary: hsl(${primaryHSL}), Secondary: hsl(${secondaryHSL}))`);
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
