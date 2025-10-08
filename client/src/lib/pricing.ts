import { type Customizations, type CustomizationPricing } from "@shared/schema";

export interface PricingBreakdown {
  basePrice: number;
  engravedNamePrice: number;
  engravedPillarsPrice: number;
  polishedBackPrice: number;
  deliveryPrice: number;
  couponDiscount: number;
  totalPrice: number;
}

// Cache for pricing data to avoid repeated fetches
let pricingCache: CustomizationPricing[] | null = null;

export async function fetchCustomizationPricing(): Promise<CustomizationPricing[]> {
  if (pricingCache) {
    return pricingCache;
  }

  const response = await fetch('/api/customization-pricing');
  if (!response.ok) {
    throw new Error('Failed to fetch pricing data');
  }
  
  pricingCache = await response.json();
  return pricingCache;
}

export function getPriceByItemType(pricingData: CustomizationPricing[], itemType: string): number {
  const item = pricingData.find(p => p.itemType === itemType && p.isActive);
  return item?.price ?? 0;
}

export async function calculatePricing(basePrice: number, customizations: Customizations): Promise<PricingBreakdown> {
  // Fetch pricing data from API
  const pricingData = await fetchCustomizationPricing();
  
  let deliveryPrice = 0;
  
  // Set delivery/installation price based on selected method
  if (customizations.deliveryMethod === 'delivery') {
    deliveryPrice = getPriceByItemType(pricingData, 'delivery');
  } else if (customizations.deliveryMethod === 'installation') {
    deliveryPrice = getPriceByItemType(pricingData, 'installation');
  } else {
    // Factory pickup: no additional cost
    deliveryPrice = 0;
  }

  let engravedNamePrice = 0;
  let engravedPillarsPrice = 0;
  let polishedBackPrice = 0;
  let couponDiscount = 0;

  if (customizations.engravedName) {
    engravedNamePrice = getPriceByItemType(pricingData, 'engraved_name');
  }
  if (customizations.engravedPillars) {
    engravedPillarsPrice = getPriceByItemType(pricingData, 'engraved_pillars');
  }
  if (customizations.polishedBack) {
    polishedBackPrice = getPriceByItemType(pricingData, 'polished_back');
  }

  // Apply coupon discount for "avbobelite" - deducts R2997 (299700 cents)
  if (customizations.couponCode?.toLowerCase() === 'avbobelite') {
    couponDiscount = 299700; // R2,997 in cents
  }

  const totalPrice = basePrice + engravedNamePrice + engravedPillarsPrice + polishedBackPrice + deliveryPrice - couponDiscount;

  return {
    basePrice,
    engravedNamePrice,
    engravedPillarsPrice,
    polishedBackPrice,
    deliveryPrice,
    couponDiscount,
    totalPrice,
  };
}

export function formatPrice(priceInCents: number): string {
  return `R${(priceInCents / 100).toLocaleString()}`;
}

export function formatPriceWithoutSymbol(priceInCents: number): string {
  return (priceInCents / 100).toLocaleString();
}
