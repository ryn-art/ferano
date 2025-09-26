import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Tombstone Designs Table
export const tombstoneDesigns = pgTable("tombstone_designs", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  basePrice: integer("base_price").notNull().default(349700), // R3,497 in cents
  category: text("category").notNull(), // traditional, modern, custom
  frontImageUrl: text("front_image_url").notNull(),
  threeDImageUrl: text("three_d_image_url").notNull(),
  features: json("features").$type<string[]>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

// Orders Table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  designId: varchar("design_id").notNull().references(() => tombstoneDesigns.id),
  customerDetails: json("customer_details").$type<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  }>().notNull(),
  memorialDetails: json("memorial_details").$type<{
    deceasedName: string;
    birthDate: string;
    deathDate: string;
    inscription?: string;
    baseblockText?: string;
  }>().notNull(),
  deliveryDetails: json("delivery_details").$type<{
    deliveryMethod: "factory-pickup" | "delivery" | "installation";
    address?: string;
    city?: string;
    province?: string;
    postalCode?: string;
    deliveryNotes?: string;
    graveNumber?: string;
    contactPersonName?: string;
    contactPersonPhone?: string;
  }>().notNull(),
  customizations: json("customizations").$type<{
    engravedName: boolean;
    engravedPillars: boolean;
    polishedBack: boolean;
    couponCode?: string;
    deliveryMethod: "factory-pickup" | "delivery" | "installation";
  }>().notNull(),
  pricing: json("pricing").$type<{
    basePrice: number;
    engravedNamePrice: number;
    engravedPillarsPrice: number;
    polishedBackPrice: number;
    deliveryPrice: number;
    couponDiscount: number;
    totalPrice: number;
  }>().notNull(),
  status: text("status").notNull().default("pending"), // pending, confirmed, in_production, shipped, completed
  paymentMethod: text("payment_method"), // bank-transfer, card, ozow
  paymentStatus: text("payment_status").default("pending"), // pending, processing, completed, failed, cancelled
  transactionId: text("transaction_id"), // Ozow transaction reference
  paymentUrl: text("payment_url"), // Ozow payment redirect URL
  paymentCompletedAt: timestamp("payment_completed_at"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Zod Schemas
export const customerDetailsSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
});

export const memorialDetailsSchema = z.object({
  deceasedName: z.string().min(1, "Name of deceased is required"),
  birthDate: z.string().min(1, "Birth date is required"),
  deathDate: z.string().min(1, "Death date is required"),
  inscription: z.string().optional(),
  baseblockText: z.string().optional(),
});

// Create a factory function for memorial details schema with customizations context
export const createMemorialDetailsSchema = (engravedNameSelected: boolean = false) => {
  return memorialDetailsSchema.refine((data) => {
    // If engraved name is selected, baseblock text is required
    if (engravedNameSelected && (!data.baseblockText || data.baseblockText.trim().length === 0)) {
      return false;
    }
    return true;
  }, {
    message: "Baseblock engraving text is required when Engraved Name on Base is selected",
    path: ["baseblockText"]
  });
};

export const deliveryDetailsSchema = z.object({
  deliveryMethod: z.enum(["factory-pickup", "delivery", "installation"]).default("factory-pickup"),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),
  deliveryNotes: z.string().optional(),
  // Installation-specific fields
  graveNumber: z.string().optional(),
  contactPersonName: z.string().optional(),
  contactPersonPhone: z.string().optional(),
}).refine((data) => {
  // If delivery or installation is selected, require address details
  if (data.deliveryMethod === "delivery" || data.deliveryMethod === "installation") {
    if (!data.address || data.address.length === 0 || 
        !data.city || data.city.length === 0 || 
        !data.province || data.province.length === 0 || 
        !data.postalCode || data.postalCode.length < 4) {
      return false;
    }
  }
  
  // If installation is selected, require grave number and contact details
  if (data.deliveryMethod === "installation") {
    return data.graveNumber && data.graveNumber.length > 0 &&
           data.contactPersonName && data.contactPersonName.length > 0 &&
           data.contactPersonPhone && data.contactPersonPhone.length > 0;
  }
  return true;
}, {
  message: "Please complete all required fields for the selected service type",
  path: ["deliveryMethod"]
});

export const customizationsSchema = z.object({
  engravedName: z.boolean().default(false),
  engravedPillars: z.boolean().default(false),
  polishedBack: z.boolean().default(false),
  couponCode: z.string().optional(),
  deliveryMethod: z.enum(["factory-pickup", "delivery", "installation"]).default("factory-pickup"),
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  customerDetails: customerDetailsSchema,
  memorialDetails: memorialDetailsSchema,
  deliveryDetails: deliveryDetailsSchema,
  customizations: customizationsSchema,
}).refine((data) => {
  // If engraved name is selected, baseblock text is required
  if (data.customizations.engravedName && (!data.memorialDetails.baseblockText || data.memorialDetails.baseblockText.trim().length === 0)) {
    return false;
  }
  return true;
}, {
  message: "Baseblock engraving text is required when Engraved Name on Base is selected",
  path: ["memorialDetails", "baseblockText"]
});

export const orderSummarySchema = z.object({
  designId: z.string(),
  customizations: customizationsSchema,
  customerDetails: customerDetailsSchema,
  memorialDetails: memorialDetailsSchema,
  deliveryDetails: deliveryDetailsSchema,
  paymentMethod: z.enum(["bank-transfer", "ozow-eft", "ozow-card"]),
});

export type TombstoneDesign = typeof tombstoneDesigns.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type CustomerDetails = z.infer<typeof customerDetailsSchema>;
export type MemorialDetails = z.infer<typeof memorialDetailsSchema>;
export type DeliveryDetails = z.infer<typeof deliveryDetailsSchema>;
export type Customizations = z.infer<typeof customizationsSchema>;
export type OrderSummary = z.infer<typeof orderSummarySchema>;

// Premium Tombstone Designs Data (EL001-EL014) - Using Actual Design Images
export const premiumDesigns: Omit<TombstoneDesign, 'createdAt'>[] = [
  {
    id: "EL001",
    name: "Classic Elegance",
    description: "Timeless tribute with gentle floral backdrop.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL001.png",
    threeDImageUrl: "@assets/designs/3d/EL001 - 3D.png",
    features: ["Granite background", "Elegant gold-trimmed oval frame", "Delicate floral backdrop", "Perfect for classic and refined preferences"],
    isActive: true,
  },
  {
    id: "EL002",
    name: "African Legacy",
    description: "Celebrating cultural heritage with vibrant symbolism",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL002 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL002 - 3D.png",
    features: ["Rich earth-tone sunset backdrop", "Traditional African tribal patterns", "Cultural motifs and symbols", "Contemporary interpretation of traditional design"],
    isActive: true,
  },
  {
    id: "EL003",
    name: "Mountain Majesty",
    description: "Natures grandeur in peaceful reflection.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL003 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL003 - 3D.png",
    features: ["Granite background", "Stunning mountain landscape backdrop", "Elegant arch-shaped frame", "Misty, atmospheric setting"],
    isActive: true,
  },
  {
    id: "EL004",
    name: "Golden Blooms",
    description: "Elegant floral grace with timeless beauty.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL004 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL004 - 3D.png",
    features: ["Granite background", "Pure white magnolia blooms", "Delicate gold leaf accents", "Soft, elegant composition"],
    isActive: true,
  },
  {
    id: "EL005",
    name: "Heavenly Simplicity",
    description: "Modern grace with celestial charm.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL005 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL005 - 3D.png",
    features: ["Granite & gentle cloud background", "Contemporary minimalist design", "Soft, peaceful atmosphere", "Perfect balance of simplicity and elegance"],
    isActive: true,
  },
  {
    id: "EL006",
    name: "Royal Blooms",
    description: "Majestic florals in soft purple hues.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL006 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL006 - 3D.png",
    features: ["Granite & purple and pink roses", "Elegant taupe accent panel", "Modern circular frame design", "Contemporary romantic styling"],
    isActive: true,
  },
  {
    id: "EL007",
    name: "Starlet Garden",
    description: "Modern botanical elegance with celestial charm.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL007 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL007 - 3D.png",
    features: ["Granite background", "Fresh eucalyptus and white roses", "Triple rose gold circular frames", "Delicate starry background", "Contemporary botanical styling"],
    isActive: true,
  },
  {
    id: "EL008",
    name: "Geometric Bloom",
    description: "Contemporary florals with artistic flair.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL008 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL008 - 3D.png",
    features: ["Granite background", "Vibrant blue anemone flowers", "Pristine white magnolias", "Modern geometric pentagon frame", "Gold splatter artistic accent", "Fresh green foliage details"],
    isActive: true,
  },
  {
    id: "EL009",
    name: "Cathedral Grace",
    description: "Architectural elegance with sacred symmetry.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL009 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL009 - 3D.png",
    features: ["Granite background", "Classic gold architectural arches", "Diamond accent details", "Geometric line work", "Timeless cathedral-inspired design"],
    isActive: true,
  },
  {
    id: "EL010",
    name: "Peace Dove",
    description: "Grace and serenity in golden artistry.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL010 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL010 - 3D.png",
    features: ["Granite background", "Elegant gold dove with olive branch", "Ornate border elements", "Classic yet contemporary styling", "Gold & Silver Engraving Available"],
    isActive: true,
  },
  {
    id: "EL011",
    name: "Sacred Hands",
    description: "A symbol of faith and divine protection.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL011 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL011 - 3D.png",
    features: ["Granite background", "Gold embossed hands embracing/holding a cross", "Symbolic spiritual protection design", "Geometric border detail at base", "Gold & Silver Engraving Available"],
    isActive: true,
  },
  {
    id: "EL012",
    name: "Classic Scrolls",
    description: "Timeless elegance with ornate detailing.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL012 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL012 - 3D.png",
    features: ["Granite background", "Sophisticated gold scrollwork design", "Perfectly balanced side flourishes", "Intricate decorative elements"],
    isActive: true,
  },
  {
    id: "EL013",
    name: "African Sunset",
    description: "Where memories meet the setting sun.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL013 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL013 - 3D.png",
    features: ["African sunset landscape design", "Traditional geometric pattern frame", "Perfect blend of culture and elegance"],
    isActive: true,
  },
  {
    id: "EL014",
    name: "Garden of Memory",
    description: "Elegant florals with timeless beauty.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "@assets/designs/front/EL014 - Front.png",
    threeDImageUrl: "@assets/designs/3d/EL014 - 3D.png",
    features: ["White magnolia and leaf arrangement", "Fresh green foliage accents", "Classic yet contemporary styling"],
    isActive: true,
  },
];
