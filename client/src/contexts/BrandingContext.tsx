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

export const BrandingProvider: React.FC<BrandingProviderProps> = ({ children }) => {
  const [appliedBranding, setAppliedBranding] = useState<SupplierBranding | null>(null);

  const { data: branding, isLoading, isError } = useQuery<SupplierBranding>({
    queryKey: ['/api/supplier-branding/current'],
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (branding && (
      branding.id !== appliedBranding?.id ||
      branding.primaryColor !== appliedBranding?.primaryColor ||
      branding.secondaryColor !== appliedBranding?.secondaryColor ||
      branding.logoUrl !== appliedBranding?.logoUrl
    )) {
      setAppliedBranding(branding);
      
      const root = document.documentElement;
      root.style.setProperty('--brand-primary', branding.primaryColor);
      root.style.setProperty('--brand-secondary', branding.secondaryColor);
      
      console.log(`Applied branding for: ${branding.supplierName}`);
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
