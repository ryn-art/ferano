import type { Customizations, MemorialDetails, DeliveryDetails } from "@shared/schema";

// Simple cart item for pre-payment phase (design selection only)
export interface SimpleCartItem {
  id: string; // Unique ID for this cart item (UUID)
  designId: string;
  designName: string;
  basePrice: number; // Snapshot of design's base price at time of adding
  frontImageUrl?: string; // For display in cart
  addedAt: number; // Timestamp when added to cart
}

// Full cart item with all details (used post-payment)
export interface CartItemPricing {
  basePrice: number;
  engravedNamePrice: number;
  engravedPillarsPrice: number;
  polishedBackPrice: number;
  deliveryPrice: number;
  couponDiscount: number;
  totalPrice: number;
}

export interface CartItem {
  id: string; // Unique ID for this cart item (UUID)
  designId: string;
  designName: string;
  customizations: Customizations;
  memorialDetails: MemorialDetails;
  deliveryDetails: DeliveryDetails;
  pricing: CartItemPricing;
  frontImageUrl?: string; // For display in cart
  addedAt: number; // Timestamp when added to cart
}

export interface CartTotals {
  subtotal: number; // Sum of all base prices
  totalDeliveryFees: number; // Sum of all delivery fees (0 for simple cart)
  totalDiscount: number; // Sum of all discounts
  grandTotal: number; // Final total to pay
}
