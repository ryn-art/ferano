import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Tombstone Designs Table
export const tombstoneDesigns = pgTable("tombstone_designs", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  basePrice: integer("base_price").notNull().default(299700), // R2,997 in cents
  category: text("category").notNull(), // traditional, modern, custom
  imageUrl: text("image_url").notNull(),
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
    dates: string;
    inscription?: string;
  }>().notNull(),
  deliveryDetails: json("delivery_details").$type<{
    address: string;
    city: string;
    province: string;
    postalCode: string;
    deliveryNotes?: string;
  }>().notNull(),
  customizations: json("customizations").$type<{
    engravedName: boolean;
    engravedPillars: boolean;
    polishedBack: boolean;
  }>().notNull(),
  pricing: json("pricing").$type<{
    basePrice: number;
    engravedNamePrice: number;
    engravedPillarsPrice: number;
    polishedBackPrice: number;
    deliveryPrice: number;
    totalPrice: number;
  }>().notNull(),
  status: text("status").notNull().default("pending"), // pending, confirmed, in_production, shipped, completed
  paymentMethod: text("payment_method"), // bank-transfer, card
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
  dates: z.string().min(1, "Dates are required"),
  inscription: z.string().optional(),
});

export const deliveryDetailsSchema = z.object({
  address: z.string().min(1, "Delivery address is required"),
  city: z.string().min(1, "City is required"),
  province: z.string().min(1, "Province is required"),
  postalCode: z.string().min(4, "Valid postal code is required"),
  deliveryNotes: z.string().optional(),
});

export const customizationsSchema = z.object({
  engravedName: z.boolean().default(false),
  engravedPillars: z.boolean().default(false),
  polishedBack: z.boolean().default(false),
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
});

export const orderSummarySchema = z.object({
  designId: z.string(),
  customizations: customizationsSchema,
  customerDetails: customerDetailsSchema,
  memorialDetails: memorialDetailsSchema,
  deliveryDetails: deliveryDetailsSchema,
  paymentMethod: z.enum(["bank-transfer", "card"]),
});

export type TombstoneDesign = typeof tombstoneDesigns.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type CustomerDetails = z.infer<typeof customerDetailsSchema>;
export type MemorialDetails = z.infer<typeof memorialDetailsSchema>;
export type DeliveryDetails = z.infer<typeof deliveryDetailsSchema>;
export type Customizations = z.infer<typeof customizationsSchema>;
export type OrderSummary = z.infer<typeof orderSummarySchema>;

// Premium Tombstone Designs Data (EL001-EL014) - Exact Match to Elite Memorials Official Catalog
export const premiumDesigns: Omit<TombstoneDesign, 'createdAt'>[] = [
  {
    id: "EL001",
    name: "Classic Elegance",
    description: "Timeless tribute with gentle floral backdrop.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite background", "Elegant gold-trimmed oval frame", "Delicate floral backdrop", "Perfect for classic and refined preferences"],
    isActive: true,
  },
  {
    id: "EL002",
    name: "African Legacy",
    description: "Celebrating cultural heritage with vibrant symbolism.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1573855619003-97b4799dcd8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Rich earth-tone sunset backdrop", "Traditional African tribal patterns", "Cultural motifs and symbols", "Contemporary interpretation of traditional design"],
    isActive: true,
  },
  {
    id: "EL003",
    name: "Mountain Majesty",
    description: "Nature's grandeur in peaceful reflection.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite background", "Stunning mountain landscape backdrop", "Elegant arch-shaped frame", "Misty, atmospheric setting"],
    isActive: true,
  },
  {
    id: "EL004",
    name: "Golden Blooms",
    description: "Elegant floral grace with timeless beauty.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite background", "Pure white magnolia blooms", "Delicate gold leaf accents", "Soft, elegant composition"],
    isActive: true,
  },
  {
    id: "EL005",
    name: "Heavenly Simplicity",
    description: "Modern grace with celestial charm.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite & gentle cloud background", "Contemporary minimalist design", "Soft, peaceful atmosphere", "Perfect balance of simplicity and elegance"],
    isActive: true,
  },
  {
    id: "EL006",
    name: "Royal Blooms",
    description: "Majestic florals in soft purple hues.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1518709594023-6eab9bab7b23?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite & purple and pink roses", "Elegant taupe accent panel", "Modern circular frame design", "Contemporary romantic styling"],
    isActive: true,
  },
  {
    id: "EL007",
    name: "Starlet Garden",
    description: "Modern botanical elegance with celestial charm.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite background", "Fresh eucalyptus and white roses", "Triple rose gold circular frames", "Delicate starry background", "Contemporary botanical styling"],
    isActive: true,
  },
  {
    id: "EL008",
    name: "Geometric Bloom",
    description: "Contemporary florals with artistic flair.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1519817914152-22d216bb9170?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite background", "Vibrant blue anemone flowers", "Pristine white magnolias", "Modern geometric pentagon frame", "Gold splatter artistic accent", "Fresh green foliage details"],
    isActive: true,
  },
  {
    id: "EL009",
    name: "Cathedral Grace",
    description: "Architectural elegance with sacred symmetry.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1503764654157-72d979d9af2f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite background", "Classic gold architectural arches", "Diamond accent details", "Geometric line work", "Timeless cathedral-inspired design"],
    isActive: true,
  },
  {
    id: "EL010",
    name: "Peace Dove",
    description: "Grace and serenity in golden artistry.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1512238701577-87a66e58a3fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite background", "Elegant gold dove with olive branch", "Ornate border elements", "Classic yet contemporary styling", "Gold & Silver Engraving Available"],
    isActive: true,
  },
  {
    id: "EL011",
    name: "Sacred Hands",
    description: "A symbol of faith and divine protection.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1541543090099-1b2dd3e36f4a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite background", "Gold embossed hands embracing/holding a cross", "Symbolic spiritual protection design", "Geometric border detail at base", "Gold & Silver Engraving Available"],
    isActive: true,
  },
  {
    id: "EL012",
    name: "Classic Scrolls",
    description: "Timeless elegance with ornate detailing.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Granite background", "Sophisticated gold scrollwork design", "Perfectly balanced side flourishes", "Intricate decorative elements"],
    isActive: true,
  },
  {
    id: "EL013",
    name: "African Legacy",
    description: "Where memories meet the setting sun.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["African sunset landscape design", "Traditional geometric pattern frame", "Perfect blend of culture and elegance"],
    isActive: true,
  },
  {
    id: "EL014",
    name: "Garden of Memory",
    description: "Elegant florals with timeless beauty.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1578068319437-88c0066fa2e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["White magnolia and leaf arrangement", "Fresh green foliage accents", "Classic yet contemporary styling"],
    isActive: true,
  },
];
