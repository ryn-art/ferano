import { type Customizations } from "@shared/schema";

export interface PricingBreakdown {
  basePrice: number;
  engravedNamePrice: number;
  engravedPillarsPrice: number;
  polishedBackPrice: number;
  deliveryPrice: number;
  totalPrice: number;
}

export function calculatePricing(basePrice: number, customizations: Customizations): PricingBreakdown {
  const deliveryPrice = 75000; // R750 in cents
  let engravedNamePrice = 0;
  let engravedPillarsPrice = 0;
  let polishedBackPrice = 0;

  if (customizations.engravedName) engravedNamePrice = 125000; // R1,250
  if (customizations.engravedPillars) engravedPillarsPrice = 135000; // R1,350
  if (customizations.polishedBack) polishedBackPrice = 175000; // R1,750

  const totalPrice = basePrice + engravedNamePrice + engravedPillarsPrice + polishedBackPrice + deliveryPrice;

  return {
    basePrice,
    engravedNamePrice,
    engravedPillarsPrice,
    polishedBackPrice,
    deliveryPrice,
    totalPrice,
  };
}

export function formatPrice(priceInCents: number): string {
  return `R${(priceInCents / 100).toLocaleString()}`;
}

export function formatPriceWithoutSymbol(priceInCents: number): string {
  return (priceInCents / 100).toLocaleString();
}
