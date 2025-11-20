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

// Supplier Branding Table
export const supplierBranding = pgTable("supplier_branding", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  domain: text("domain").notNull().unique(),
  supplierId: text("supplier_id").notNull().unique(),
  supplierName: text("supplier_name").notNull(),
  loginEmail: text("login_email").unique(),
  passwordHash: text("password_hash"),
  logoUrl: text("logo_url"),
  primaryColor: text("primary_color").notNull().default("#8B7355"),
  secondaryColor: text("secondary_color").notNull().default("#D4AF37"),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone").notNull(),
  contactAddress: text("contact_address"),
  notificationEmails: text("notification_emails").array().notNull().default(sql`ARRAY[]::text[]`),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Customization Pricing Table
export const customizationPricing = pgTable("customization_pricing", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  itemType: text("item_type").notNull().unique(), // engraved_name, engraved_pillars, polished_back, delivery, installation
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // Price in cents
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Orders Table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey(),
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
    uploadedImage?: string;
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
    engravingColor?: "white" | "gold" | "silver";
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
  detailsStatus: text("details_status").notNull().default("details_pending"), // details_pending, details_completed
  paymentMethod: text("payment_method"), // bank-transfer, payfast-card, payfast-eft
  paymentStatus: text("payment_status").default("pending"), // pending, processing, completed, failed, cancelled
  payfastTransactionId: text("payfast_transaction_id"), // PayFast transaction reference
  payfastPaymentId: text("payfast_payment_id"), // PayFast payment ID
  paymentUrl: text("payment_url"), // PayFast payment redirect URL
  paymentCompletedAt: timestamp("payment_completed_at"),
  supplierId: text("supplier_id"), // Unique identifier for website/supplier
  supplierName: text("supplier_name"), // Human-readable supplier name
  referralSource: text("referral_source"), // Referral source (e.g., google-ads, facebook)
  gohighlevelContactId: text("gohighlevel_contact_id"), // GoHighLevel CRM contact ID
  gohighlevelOpportunityId: text("gohighlevel_opportunity_id"), // GoHighLevel CRM opportunity ID
  orderGroupId: varchar("order_group_id"), // Links to order group for multi-item cart purchases
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Order Groups Table - Groups multiple orders from a single cart/transaction
export const orderGroups = pgTable("order_groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerDetails: json("customer_details").$type<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  }>().notNull(),
  pricing: json("pricing").$type<{
    subtotal: number;
    totalDeliveryFees: number;
    totalDiscount: number;
    grandTotal: number;
  }>().notNull(),
  paymentMethod: text("payment_method"), // bank-transfer, payfast-card, payfast-eft
  paymentStatus: text("payment_status").default("pending"), // pending, processing, completed, failed, cancelled
  payfastTransactionId: text("payfast_transaction_id"),
  payfastPaymentId: text("payfast_payment_id"),
  paymentUrl: text("payment_url"),
  paymentCompletedAt: timestamp("payment_completed_at"),
  supplierId: text("supplier_id"),
  supplierName: text("supplier_name"),
  referralSource: text("referral_source"),
  gohighlevelContactId: text("gohighlevel_contact_id"), // Single contact for all orders in group
  itemCount: integer("item_count").notNull().default(1), // Number of orders in this group
  overallStatus: text("overall_status").notNull().default("payment_pending"), // payment_pending, payment_successful, fully_completed
  lastReminderSentAt: timestamp("last_reminder_sent_at"), // Track when last reminder email was sent
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

// Processed ITNs Table - Tracks processed PayFast ITN notifications to prevent duplicates
export const processedItns = pgTable("processed_itns", {
  id: varchar("id").primaryKey(), // Format: {orderId}_{paymentId}_{status}
  processedAt: timestamp("processed_at").default(sql`now()`).notNull(),
});

// PayFast ITN Debug Logs - Comprehensive logging of all ITN attempts for debugging
export const payfastItnLogs = pgTable("payfast_itn_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").default(sql`now()`).notNull(),
  requestIp: text("request_ip"),
  requestHeaders: json("request_headers").$type<Record<string, string>>(),
  requestBody: json("request_body").$type<Record<string, any>>(),
  orderId: varchar("order_id"),
  validationResults: json("validation_results").$type<{
    ipValidation?: { passed: boolean; clientIp?: string; normalizedIp?: string; error?: string };
    signatureValidation?: { passed: boolean; error?: string };
    dataValidation?: { passed: boolean; error?: string };
    paymentStatusValidation?: { passed: boolean; error?: string };
  }>(),
  success: boolean("success").notNull(),
  errorMessage: text("error_message"),
  responseStatus: integer("response_status"),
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
  uploadedImage: z.string().optional(),
});

// Create a factory function for memorial details schema with customizations context
export const createMemorialDetailsSchema = (engravedNameSelected: boolean = false) => {
  return memorialDetailsSchema
    .refine((data) => {
      // If engraved name is selected, baseblock text is required
      if (engravedNameSelected && (!data.baseblockText || data.baseblockText.trim().length === 0)) {
        return false;
      }
      return true;
    }, {
      message: "Baseblock engraving text is required when Engraved Name on Base is selected",
      path: ["baseblockText"]
    })
    .refine((data) => {
      // Check that death date is not before birth date
      if (!data.birthDate || !data.deathDate) {
        return true; // Skip validation if dates are missing (required validation will catch this)
      }
      
      // Parse DD/MM/YYYY format dates
      const parseBirthDate = (dateStr: string) => {
        const [day, month, year] = dateStr.split('/').map(Number);
        return new Date(year, month - 1, day);
      };
      
      const birthDate = parseBirthDate(data.birthDate);
      const deathDate = parseBirthDate(data.deathDate);
      
      // Death date must be equal to or after birth date
      return deathDate >= birthDate;
    }, {
      message: "Death date cannot be before birth date",
      path: ["deathDate"]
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
}).superRefine((data, ctx) => {
  // If delivery or installation is selected, require address details
  if (data.deliveryMethod === "delivery" || data.deliveryMethod === "installation") {
    if (!data.address || data.address.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Address is required for delivery/installation",
        path: ["address"]
      });
    }
    if (!data.city || data.city.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "City is required for delivery/installation",
        path: ["city"]
      });
    }
    if (!data.province || data.province.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Province is required for delivery/installation",
        path: ["province"]
      });
    }
    if (!data.postalCode || data.postalCode.length < 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Valid postal code is required for delivery/installation",
        path: ["postalCode"]
      });
    }
  }
  
  // If installation is selected, require grave number and contact details
  if (data.deliveryMethod === "installation") {
    if (!data.graveNumber || data.graveNumber.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Grave number is required for installation",
        path: ["graveNumber"]
      });
    }
    if (!data.contactPersonName || data.contactPersonName.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Contact person name is required for installation",
        path: ["contactPersonName"]
      });
    }
    if (!data.contactPersonPhone || data.contactPersonPhone.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Contact person phone is required for installation",
        path: ["contactPersonPhone"]
      });
    }
  }
});

export const customizationsSchema = z.object({
  engravedName: z.boolean().default(false),
  engravingColor: z.enum(["white", "gold", "silver"]).optional(),
  engravedPillars: z.boolean().default(false),
  polishedBack: z.boolean().default(false),
  couponCode: z.string().optional(),
  deliveryMethod: z.enum(["factory-pickup", "delivery", "installation"]).default("factory-pickup"),
}).refine((data) => {
  // If engraved name is selected, engraving color is required
  if (data.engravedName && !data.engravingColor) {
    return false;
  }
  return true;
}, {
  message: "Engraving color is required when Engraved Name on Base is selected",
  path: ["engravingColor"]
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
  paymentMethod: z.enum(["bank-transfer", "payfast-card", "payfast-eft"]),
});

export const insertSupplierBrandingSchema = createInsertSchema(supplierBranding).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCustomizationPricingSchema = createInsertSchema(customizationPricing).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderGroupSchema = createInsertSchema(orderGroups).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  customerDetails: customerDetailsSchema,
});

export type TombstoneDesign = typeof tombstoneDesigns.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type OrderGroup = typeof orderGroups.$inferSelect;
export type InsertOrderGroup = z.infer<typeof insertOrderGroupSchema>;
export type CustomerDetails = z.infer<typeof customerDetailsSchema>;
export type MemorialDetails = z.infer<typeof memorialDetailsSchema>;
export type DeliveryDetails = z.infer<typeof deliveryDetailsSchema>;
export type Customizations = z.infer<typeof customizationsSchema>;
export type OrderSummary = z.infer<typeof orderSummarySchema>;
export type SupplierBranding = typeof supplierBranding.$inferSelect;
export type InsertSupplierBranding = z.infer<typeof insertSupplierBrandingSchema>;
export type CustomizationPricing = typeof customizationPricing.$inferSelect;
export type InsertCustomizationPricing = z.infer<typeof insertCustomizationPricingSchema>;
export type PayfastItnLog = typeof payfastItnLogs.$inferSelect;

// Premium Tombstone Designs Data (EL001-EL014) - Using Design IDs for image lookup
export const premiumDesigns: Omit<TombstoneDesign, 'createdAt'>[] = [
  {
    id: "EL001",
    name: "Classic Elegance",
    description: "Timeless tribute with gentle floral backdrop.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL001",
    threeDImageUrl: "EL001",
    features: ["Granite background", "Elegant gold-trimmed oval frame", "Delicate floral backdrop", "Perfect for classic and refined preferences"],
    isActive: true,
  },
  {
    id: "EL002",
    name: "African Legacy",
    description: "Celebrating cultural heritage with vibrant symbolism",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL002",
    threeDImageUrl: "EL002",
    features: ["Rich earth-tone sunset backdrop", "Traditional African tribal patterns", "Cultural motifs and symbols", "Contemporary interpretation of traditional design"],
    isActive: true,
  },
  {
    id: "EL003",
    name: "Mountain Majesty",
    description: "Natures grandeur in peaceful reflection.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL003",
    threeDImageUrl: "EL003",
    features: ["Granite background", "Stunning mountain landscape backdrop", "Elegant arch-shaped frame", "Misty, atmospheric setting"],
    isActive: true,
  },
  {
    id: "EL004",
    name: "Golden Blooms",
    description: "Elegant floral grace with timeless beauty.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL004",
    threeDImageUrl: "EL004",
    features: ["Granite background", "Pure white magnolia blooms", "Delicate gold leaf accents", "Soft, elegant composition"],
    isActive: true,
  },
  {
    id: "EL005",
    name: "Heavenly Simplicity",
    description: "Modern grace with celestial charm.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL005",
    threeDImageUrl: "EL005",
    features: ["Granite & gentle cloud background", "Contemporary minimalist design", "Soft, peaceful atmosphere", "Perfect balance of simplicity and elegance"],
    isActive: true,
  },
  {
    id: "EL006",
    name: "Royal Blooms",
    description: "Majestic florals in soft purple hues.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL006",
    threeDImageUrl: "EL006",
    features: ["Granite & purple and pink roses", "Elegant taupe accent panel", "Modern circular frame design", "Contemporary romantic styling"],
    isActive: true,
  },
  {
    id: "EL007",
    name: "Starlet Garden",
    description: "Modern botanical elegance with celestial charm.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL007",
    threeDImageUrl: "EL007",
    features: ["Granite background", "Fresh eucalyptus and white roses", "Triple rose gold circular frames", "Delicate starry background", "Contemporary botanical styling"],
    isActive: true,
  },
  {
    id: "EL008",
    name: "Geometric Bloom",
    description: "Contemporary florals with artistic flair.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL008",
    threeDImageUrl: "EL008",
    features: ["Granite background", "Vibrant blue anemone flowers", "Pristine white magnolias", "Modern geometric pentagon frame", "Gold splatter artistic accent", "Fresh green foliage details"],
    isActive: true,
  },
  {
    id: "EL009",
    name: "Cathedral Grace",
    description: "Architectural elegance with sacred symmetry.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL009",
    threeDImageUrl: "EL009",
    features: ["Granite background", "Classic gold architectural arches", "Diamond accent details", "Geometric line work", "Timeless cathedral-inspired design"],
    isActive: true,
  },
  {
    id: "EL010",
    name: "Peace Dove",
    description: "Grace and serenity in golden artistry.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL010",
    threeDImageUrl: "EL010",
    features: ["Granite background", "Elegant gold dove with olive branch", "Ornate border elements", "Classic yet contemporary styling", "Gold & Silver Engraving Available"],
    isActive: true,
  },
  {
    id: "EL011",
    name: "Sacred Hands",
    description: "A symbol of faith and divine protection.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL011",
    threeDImageUrl: "EL011",
    features: ["Granite background", "Gold embossed hands embracing/holding a cross", "Symbolic spiritual protection design", "Geometric border detail at base", "Gold & Silver Engraving Available"],
    isActive: true,
  },
  {
    id: "EL012",
    name: "Classic Scrolls",
    description: "Timeless elegance with ornate detailing.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL012",
    threeDImageUrl: "EL012",
    features: ["Granite background", "Sophisticated gold scrollwork design", "Perfectly balanced side flourishes", "Intricate decorative elements"],
    isActive: true,
  },
  {
    id: "EL013",
    name: "African Sunset",
    description: "Where memories meet the setting sun.",
    basePrice: 349700,
    category: "modern",
    frontImageUrl: "EL013",
    threeDImageUrl: "EL013",
    features: ["African sunset landscape design", "Traditional geometric pattern frame", "Perfect blend of culture and elegance"],
    isActive: true,
  },
  {
    id: "EL014",
    name: "Garden of Memory",
    description: "Elegant florals with timeless beauty.",
    basePrice: 1000, // R10 for live payment testing
    category: "modern",
    frontImageUrl: "EL014",
    threeDImageUrl: "EL014",
    features: ["White magnolia and leaf arrangement", "Fresh green foliage accents", "Classic yet contemporary styling"],
    isActive: true,
  },
  {
    id: "EL015",
    name: "Rosewood Halo",
    description: "A modern blend of florals and starlit elegance.",
    basePrice: 349700,
    category: "adult",
    frontImageUrl: "EL015",
    threeDImageUrl: "EL015",
    features: ["Triple rose-gold arches", "Botanical eucalyptus wreath", "Speckled starry granite background", "Soft yet striking design"],
    isActive: true,
  },
  {
    id: "EL016",
    name: "Violet Tribute",
    description: "A bold and elegant floral arrangement of remembrance.",
    basePrice: 349700,
    category: "adult",
    frontImageUrl: "EL016",
    threeDImageUrl: "EL016",
    features: ["Vibrant violet and white florals", "Subtle foliage accents", "Granite background with contrast", "Strength balanced with gentleness"],
    isActive: true,
  },
  {
    id: "EL017",
    name: "Ascending Light",
    description: "A visual journey toward peace and eternal rest.",
    basePrice: 349700,
    category: "adult",
    frontImageUrl: "EL017",
    threeDImageUrl: "EL017",
    features: ["Grey clouds and glowing staircase", "Flying doves symbolize freedom", "Arched frame with cross crown", "Spiritual elevation theme"],
    isActive: true,
  },
  {
    id: "EL018",
    name: "Sunset Heritage",
    description: "A tribute to legacy, ancestry, and the enduring beauty of African roots.",
    basePrice: 349700,
    category: "adult",
    frontImageUrl: "EL018",
    threeDImageUrl: "EL018",
    features: ["Sunset hues with layered mountains", "Tribal pattern base design", "Silhouetted tree and birds", "Celebrates culture and dignity"],
    isActive: true,
  },
  {
    id: "EL019",
    name: "Ivory Grace",
    description: "Classic floral elegance in gold and white.",
    basePrice: 349700,
    category: "adult",
    frontImageUrl: "EL019",
    threeDImageUrl: "EL019",
    features: ["Golden leaves and ivory blossoms", "Granite background for contrast", "Balanced timeless layout", "Dignified and warm design"],
    isActive: true,
  },
  {
    id: "EL020",
    name: "Sacred Filigree",
    description: "Ornamental beauty that speaks of reverence and tradition.",
    basePrice: 349700,
    category: "adult",
    frontImageUrl: "EL020",
    threeDImageUrl: "EL020",
    features: ["Intricate gold filigree scrollwork", "Fine gold line border", "Elegant refined layout", "Spiritual strength and nobility"],
    isActive: true,
  },
  {
    id: "EL021",
    name: "Eternal Horizon",
    description: "A golden farewell beneath the African sun, where memory meets legacy.",
    basePrice: 349700,
    category: "adult",
    frontImageUrl: "EL021",
    threeDImageUrl: "EL021",
    features: ["Sunset landscape with acacia tree", "Torn granite-edge framing", "Subtle gold line accents", "Warmth and enduring spirit"],
    isActive: true,
  },
];
