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

// Premium Tombstone Designs Data (EL001-EL014)
export const premiumDesigns: Omit<TombstoneDesign, 'createdAt'>[] = [
  {
    id: "EL001",
    name: "Classic Heritage",
    description: "Traditional design with elegant carved borders and classic proportions. Perfect for timeless remembrance.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Hand-carved borders", "Classic proportions", "Premium granite", "Weather resistant"],
    isActive: true,
  },
  {
    id: "EL002",
    name: "Modern Elegance",
    description: "Contemporary design with clean lines and sophisticated minimalist aesthetic. Ideal for modern preferences.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1573855619003-97b4799dcd8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Clean lines", "Minimalist design", "Contemporary style", "Premium finish"],
    isActive: true,
  },
  {
    id: "EL003",
    name: "Royal Tribute",
    description: "Ornate design with intricate carved details and decorative elements. For those who lived life to the fullest.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://pixabay.com/get/g9c1dfce1f5710548c12dd730c79465cbf508c97ba0284fb9b2da4142ded237052f53aa23c054864b0265f7c7641243423ed972297b5f6b3a39b90f7aa344ce9b_1280.jpg",
    features: ["Intricate carvings", "Decorative elements", "Ornate design", "Premium craftsmanship"],
    isActive: true,
  },
  {
    id: "EL004",
    name: "Sacred Cross",
    description: "Cross-shaped design with religious motifs and spiritual symbolism. A testament to faith and devotion.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://pixabay.com/get/g86fc7c410228ad0b1a7178945a31bde1c420fada5829d82702f24b1e937d99e65a302244e39db968e5229641ae1149c5f0dcb522d35e7fd16120b8003a4aa163_1280.jpg",
    features: ["Cross-shaped", "Religious motifs", "Spiritual symbolism", "Faith-inspired design"],
    isActive: true,
  },
  {
    id: "EL005",
    name: "Garden Serenity",
    description: "Nature-inspired design with floral motifs and peaceful garden elements. Celebrating life's natural beauty.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Floral motifs", "Nature-inspired", "Garden elements", "Peaceful design"],
    isActive: true,
  },
  {
    id: "EL006",
    name: "Eternal Love",
    description: "Heart-themed design with romantic elements and symbols of eternal love. Perfect for devoted partnerships.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Heart motifs", "Romantic elements", "Love symbols", "Partnership tribute"],
    isActive: true,
  },
  {
    id: "EL007",
    name: "Military Honor",
    description: "Military-themed design honoring service members with dignity and respect. Featuring service emblems.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1541543090099-1b2dd3e36f4a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Military emblems", "Service honors", "Patriotic design", "Dignified tribute"],
    isActive: true,
  },
  {
    id: "EL008",
    name: "Angel's Wing",
    description: "Angelic design with wing motifs and heavenly symbolism. Representing peace and spiritual journey.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1519817914152-22d216bb9170?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Angel wing motifs", "Heavenly symbols", "Spiritual design", "Peaceful tribute"],
    isActive: true,
  },
  {
    id: "EL009",
    name: "Celtic Heritage",
    description: "Celtic-inspired design with traditional knots and ancient symbols. Honoring ancestral heritage.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1503764654157-72d979d9af2f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Celtic knots", "Ancient symbols", "Heritage design", "Traditional craftsmanship"],
    isActive: true,
  },
  {
    id: "EL010",
    name: "Modern Obelisk",
    description: "Contemporary obelisk design with geometric patterns and modern aesthetics. Striking architectural presence.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1512238701577-87a66e58a3fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Obelisk shape", "Geometric patterns", "Modern aesthetics", "Architectural presence"],
    isActive: true,
  },
  {
    id: "EL011",
    name: "Rose Garden",
    description: "Elegant rose motifs with delicate petals and thorny stems. Symbolizing love, beauty, and remembrance.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1518709594023-6eab9bab7b23?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Rose motifs", "Delicate details", "Floral beauty", "Symbolic design"],
    isActive: true,
  },
  {
    id: "EL012",
    name: "Lighthouse Beacon",
    description: "Lighthouse-inspired design symbolizing guidance and hope. Perfect for those who guided others in life.",
    basePrice: 299700,
    category: "modern",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Lighthouse design", "Guidance symbolism", "Hope representation", "Leadership tribute"],
    isActive: true,
  },
  {
    id: "EL013",
    name: "Family Tree",
    description: "Tree of life design representing family roots and growing legacy. Celebrating generational connections.",
    basePrice: 299700,
    category: "traditional",
    imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Tree of life", "Family roots", "Generational legacy", "Connection symbolism"],
    isActive: true,
  },
  {
    id: "EL014",
    name: "Infinite Memory",
    description: "Infinity symbol design representing eternal memory and unending love. Modern mathematical elegance.",
    basePrice: 299700,
    category: "custom",
    imageUrl: "https://images.unsplash.com/photo-1578068319437-88c0066fa2e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    features: ["Infinity symbol", "Eternal memory", "Mathematical elegance", "Modern symbolism"],
    isActive: true,
  },
];
