import type { Customizations, MemorialDetails, DeliveryDetails } from "@shared/schema";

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
  totalDeliveryFees: number; // Sum of all delivery fees
  totalDiscount: number; // Sum of all discounts
  grandTotal: number; // Final total to pay
}
