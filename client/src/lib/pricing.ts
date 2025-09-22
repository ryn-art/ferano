import { type Customizations } from "@shared/schema";

export interface PricingBreakdown {
  basePrice: number;
  engravedNamePrice: number;
  engravedPillarsPrice: number;
  polishedBackPrice: number;
  deliveryPrice: number;
  couponDiscount: number;
  totalPrice: number;
}

export function calculatePricing(basePrice: number, customizations: Customizations): PricingBreakdown {
  // Calculate actual base price based on delivery method
  let actualBasePrice = basePrice;
  let deliveryPrice = 0;
  
  if (customizations.deliveryMethod === 'delivery') {
    // Add R1000 to base price for delivery option (R3,497 -> R4,497)
    actualBasePrice = basePrice + 100000; // Add R1,000 in cents
    deliveryPrice = 75000; // R750 in cents
  } else {
    // Factory pickup: use base price as-is (R3,497)
    deliveryPrice = 0;
  }

  let engravedNamePrice = 0;
  let engravedPillarsPrice = 0;
  let polishedBackPrice = 0;
  let couponDiscount = 0;

  if (customizations.engravedName) engravedNamePrice = 125000; // R1,250
  if (customizations.engravedPillars) engravedPillarsPrice = 135000; // R1,350
  if (customizations.polishedBack) polishedBackPrice = 175000; // R1,750

  // Apply coupon discount for "avbobelite" - deducts R2997 (299700 cents)
  if (customizations.couponCode?.toLowerCase() === 'avbobelite') {
    couponDiscount = 299700; // R2,997 in cents
  }

  const totalPrice = actualBasePrice + engravedNamePrice + engravedPillarsPrice + polishedBackPrice + deliveryPrice - couponDiscount;

  return {
    basePrice: actualBasePrice,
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
