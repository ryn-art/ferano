import { type TombstoneDesign, type Order, type InsertOrder, type OrderGroup, type InsertOrderGroup, type SupplierBranding, type InsertSupplierBranding, type CustomizationPricing, type InsertCustomizationPricing, premiumDesigns, tombstoneDesigns, orders, orderGroups, supplierBranding, customizationPricing, payfastItnLogs } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from './db';
import { eq, and, sql } from 'drizzle-orm';
import * as bcrypt from 'bcryptjs';

export interface IStorage {
  // Designs
  getAllDesigns(): Promise<TombstoneDesign[]>;
  getDesignById(id: string): Promise<TombstoneDesign | undefined>;
  getDesignsByCategory(category: string): Promise<TombstoneDesign[]>;
  
  // Orders
  createOrder(order: InsertOrder): Promise<Order>;
  getOrderById(id: string): Promise<Order | undefined>;
  getAllOrders(): Promise<Order[]>;
  getOrdersBySupplierId(supplierId: string): Promise<Order[]>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  updateOrderPayment(id: string, paymentData: {
    paymentMethod?: string;
    paymentStatus?: string;
    payfastTransactionId?: string;
    payfastPaymentId?: string;
    paymentUrl?: string;
    paymentCompletedAt?: string;
    supplierId?: string;
    supplierName?: string;
    referralSource?: string;
  }): Promise<Order | undefined>;
  updateOrderGoHighLevelIds(id: string, gohighlevelContactId: string, gohighlevelOpportunityId: string | null): Promise<Order | undefined>;
  updateOrderDetails(id: string, details: {
    memorialDetails?: any;
    deliveryDetails?: any;
    customizations?: any;
    pricing?: any;
    detailsStatus?: string;
  }): Promise<Order | undefined>;
  getIncompleteOrdersByGroupId(orderGroupId: string): Promise<Order[]>;
  
  // Order Groups
  createOrderGroup(orderGroup: InsertOrderGroup): Promise<OrderGroup>;
  getOrderGroupById(id: string): Promise<OrderGroup | undefined>;
  updateOrderGroupPayment(id: string, paymentData: {
    paymentMethod?: string;
    paymentStatus?: string;
    payfastTransactionId?: string;
    payfastPaymentId?: string;
    paymentUrl?: string;
    paymentCompletedAt?: string;
  }): Promise<OrderGroup | undefined>;
  updateOrderGroupGoHighLevelContactId(id: string, gohighlevelContactId: string): Promise<OrderGroup | undefined>;
  updateOrderGroupOverallStatus(id: string, overallStatus: string): Promise<OrderGroup | undefined>;
  getOrdersByGroupId(orderGroupId: string): Promise<Order[]>;
  getIncompleteOrderGroups(): Promise<OrderGroup[]>;
  updateOrderGroupReminderSent(id: string): Promise<OrderGroup | undefined>;
  
  // ITN tracking for idempotency
  isITNProcessed(itnId: string): Promise<boolean>;
  markITNProcessed(itnId: string): Promise<void>;
  
  // PayFast ITN Debug Logging
  logPayFastITN(logData: {
    requestIp?: string;
    requestHeaders?: Record<string, string>;
    requestBody?: Record<string, any>;
    orderId?: string;
    validationResults?: {
      ipValidation?: { passed: boolean; clientIp?: string; normalizedIp?: string; error?: string };
      signatureValidation?: { passed: boolean; error?: string };
      dataValidation?: { passed: boolean; error?: string };
      paymentStatusValidation?: { passed: boolean; error?: string };
    };
    success: boolean;
    errorMessage?: string;
    responseStatus?: number;
  }): Promise<void>;
  getAllPayFastITNLogs(): Promise<any[]>;
  
  // Supplier Branding
  createSupplierBranding(branding: InsertSupplierBranding): Promise<SupplierBranding>;
  updateSupplierBranding(id: string, branding: Partial<InsertSupplierBranding>): Promise<SupplierBranding | undefined>;
  getSupplierBrandingByDomain(domain: string): Promise<SupplierBranding | undefined>;
  getSupplierBrandingById(id: string): Promise<SupplierBranding | undefined>;
  getSupplierBrandingBySupplierId(supplierId: string): Promise<SupplierBranding | undefined>;
  getSupplierBrandingByLoginEmail(loginEmail: string): Promise<SupplierBranding | undefined>;
  getAllSupplierBranding(): Promise<SupplierBranding[]>;
  deleteSupplierBranding(id: string): Promise<boolean>;
  
  // Customization Pricing
  getAllCustomizationPricing(): Promise<CustomizationPricing[]>;
  getCustomizationPricingById(id: string): Promise<CustomizationPricing | undefined>;
  getCustomizationPricingByItemType(itemType: string): Promise<CustomizationPricing | undefined>;
  updateCustomizationPricing(id: string, updates: Partial<InsertCustomizationPricing>): Promise<CustomizationPricing | undefined>;
  createCustomizationPricing(pricing: InsertCustomizationPricing): Promise<CustomizationPricing>;
  deleteCustomizationPricing(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private designs: Map<string, TombstoneDesign>;
  private orders: Map<string, Order>;
  private processedITNs: Set<string>;
  private supplierBranding: Map<string, SupplierBranding>;

  constructor() {
    this.designs = new Map();
    this.orders = new Map();
    this.processedITNs = new Set();
    this.supplierBranding = new Map();
    
    // Initialize with premium designs
    premiumDesigns.forEach(design => {
      this.designs.set(design.id, {
        ...design,
        createdAt: new Date(),
      });
    });

    // Add demo orders
    this.initializeDemoOrders();
    
    // Add demo supplier brandings
    this.initializeDemoSupplierBrandings();
  }

  private initializeDemoOrders() {
    const demoOrders: Order[] = [
      {
        id: randomUUID(),
        designId: "EL001",
        customerDetails: {
          firstName: "John",
          lastName: "Smith",
          email: "john.smith@example.com",
          phone: "0821234567",
        },
        memorialDetails: {
          deceasedName: "Mary Smith",
          birthDate: "1945-03-15",
          deathDate: "2024-09-20",
          inscription: "Forever in our hearts",
          baseblockText: "Beloved Mother",
        },
        deliveryDetails: {
          deliveryMethod: "installation",
          address: "123 Main Road",
          city: "Cape Town",
          province: "Western Cape",
          postalCode: "8001",
          graveNumber: "A-123",
          contactPersonName: "John Smith",
          contactPersonPhone: "0821234567",
        },
        customizations: {
          engravedName: true,
          engravingColor: "gold",
          engravedPillars: true,
          polishedBack: false,
          deliveryMethod: "installation",
        },
        pricing: {
          basePrice: 349700,
          engravedNamePrice: 150000,
          engravedPillarsPrice: 75000,
          polishedBackPrice: 0,
          deliveryPrice: 250000,
          couponDiscount: 0,
          totalPrice: 824700,
        },
        status: "confirmed",
        detailsStatus: "details_completed",
        paymentMethod: "payfast-card",
        paymentStatus: "completed",
        payfastTransactionId: "TXN-001",
        payfastPaymentId: "PF-001",
        paymentUrl: null,
        paymentCompletedAt: new Date("2024-10-05T10:30:00"),
        supplierId: "memorial-cpt",
        supplierName: "Memorial Services Cape Town",
        referralSource: "google-ads",
        gohighlevelContactId: null,
        gohighlevelOpportunityId: null,
        orderGroupId: null,
        createdAt: new Date("2024-10-05T09:00:00"),
        updatedAt: new Date("2024-10-05T10:30:00"),
      },
      {
        id: randomUUID(),
        designId: "EL014",
        customerDetails: {
          firstName: "Sarah",
          lastName: "Johnson",
          email: "sarah.j@example.com",
          phone: "0837654321",
        },
        memorialDetails: {
          deceasedName: "David Johnson",
          birthDate: "1950-07-22",
          deathDate: "2024-10-01",
          inscription: "In loving memory of a devoted father",
        },
        deliveryDetails: {
          deliveryMethod: "delivery",
          address: "456 Oak Avenue",
          city: "Johannesburg",
          province: "Gauteng",
          postalCode: "2000",
        },
        customizations: {
          engravedName: false,
          engravedPillars: false,
          polishedBack: true,
          deliveryMethod: "delivery",
        },
        pricing: {
          basePrice: 10000,
          engravedNamePrice: 0,
          engravedPillarsPrice: 0,
          polishedBackPrice: 50000,
          deliveryPrice: 150000,
          couponDiscount: 0,
          totalPrice: 210000,
        },
        status: "pending",
        paymentMethod: "payfast-card",
        paymentStatus: "processing",
        payfastTransactionId: null,
        payfastPaymentId: null,
        paymentUrl: "https://www.payfast.co.za/payment/...",
        paymentCompletedAt: null,
        supplierId: "memorial-jhb",
        supplierName: "Memorial Services Johannesburg",
        referralSource: "facebook",
        gohighlevelContactId: null,
        gohighlevelOpportunityId: null,
        orderGroupId: null,
        detailsStatus: "details_completed",
        createdAt: new Date("2024-10-06T08:15:00"),
        updatedAt: new Date("2024-10-06T08:15:00"),
      },
      {
        id: randomUUID(),
        designId: "EL005",
        customerDetails: {
          firstName: "Michael",
          lastName: "Williams",
          email: "m.williams@example.com",
          phone: "0841122334",
        },
        memorialDetails: {
          deceasedName: "Elizabeth Williams",
          birthDate: "1938-11-10",
          deathDate: "2024-09-28",
          inscription: "A life well lived",
          baseblockText: "Loving Grandmother",
        },
        deliveryDetails: {
          deliveryMethod: "installation",
          address: "789 Beach Road",
          city: "Durban",
          province: "KwaZulu-Natal",
          postalCode: "4001",
          graveNumber: "B-456",
          contactPersonName: "Michael Williams",
          contactPersonPhone: "0841122334",
        },
        customizations: {
          engravedName: true,
          engravingColor: "white",
          engravedPillars: false,
          polishedBack: true,
          deliveryMethod: "installation",
        },
        pricing: {
          basePrice: 425000,
          engravedNamePrice: 150000,
          engravedPillarsPrice: 0,
          polishedBackPrice: 50000,
          deliveryPrice: 250000,
          couponDiscount: 0,
          totalPrice: 875000,
        },
        status: "in_production",
        paymentMethod: "payfast-card",
        paymentStatus: "completed",
        payfastTransactionId: "TXN-002",
        payfastPaymentId: "PF-002",
        paymentUrl: null,
        paymentCompletedAt: new Date("2024-10-04T14:20:00"),
        supplierId: "memorial-dbn",
        supplierName: "Memorial Services Durban",
        referralSource: "website",
        gohighlevelContactId: null,
        gohighlevelOpportunityId: null,
        orderGroupId: null,
        detailsStatus: "details_completed",
        createdAt: new Date("2024-10-04T13:00:00"),
        updatedAt: new Date("2024-10-04T14:20:00"),
      },
      {
        id: randomUUID(),
        designId: "EL008",
        customerDetails: {
          firstName: "Patricia",
          lastName: "Brown",
          email: "p.brown@example.com",
          phone: "0829876543",
        },
        memorialDetails: {
          deceasedName: "Robert Brown",
          birthDate: "1942-02-14",
          deathDate: "2024-09-15",
          inscription: "Always remembered, never forgotten",
        },
        deliveryDetails: {
          deliveryMethod: "factory-pickup",
        },
        customizations: {
          engravedName: false,
          engravedPillars: true,
          polishedBack: false,
          deliveryMethod: "factory-pickup",
        },
        pricing: {
          basePrice: 389700,
          engravedNamePrice: 0,
          engravedPillarsPrice: 75000,
          polishedBackPrice: 0,
          deliveryPrice: 0,
          couponDiscount: 0,
          totalPrice: 464700,
        },
        status: "completed",
        paymentMethod: "payfast-eft",
        paymentStatus: "completed",
        payfastTransactionId: "TXN-003",
        payfastPaymentId: "PF-003",
        paymentUrl: null,
        paymentCompletedAt: new Date("2024-10-01T11:45:00"),
        supplierId: "memorial-cpt",
        supplierName: "Memorial Services Cape Town",
        referralSource: "referral",
        gohighlevelContactId: null,
        gohighlevelOpportunityId: null,
        orderGroupId: null,
        detailsStatus: "details_completed",
        createdAt: new Date("2024-10-01T10:00:00"),
        updatedAt: new Date("2024-10-01T11:45:00"),
      },
      {
        id: randomUUID(),
        designId: "EL003",
        customerDetails: {
          firstName: "James",
          lastName: "Davis",
          email: "james.davis@example.com",
          phone: "0815556677",
        },
        memorialDetails: {
          deceasedName: "Margaret Davis",
          birthDate: "1955-08-30",
          deathDate: "2024-10-03",
          inscription: "Rest in eternal peace",
        },
        deliveryDetails: {
          deliveryMethod: "delivery",
          address: "321 Park Street",
          city: "Pretoria",
          province: "Gauteng",
          postalCode: "0001",
        },
        customizations: {
          engravedName: false,
          engravedPillars: false,
          polishedBack: false,
          deliveryMethod: "delivery",
        },
        pricing: {
          basePrice: 389700,
          engravedNamePrice: 0,
          engravedPillarsPrice: 0,
          polishedBackPrice: 0,
          deliveryPrice: 150000,
          couponDiscount: 0,
          totalPrice: 539700,
        },
        status: "pending",
        paymentMethod: null,
        paymentStatus: "pending",
        payfastTransactionId: null,
        payfastPaymentId: null,
        paymentUrl: null,
        paymentCompletedAt: null,
        supplierId: null,
        supplierName: null,
        referralSource: null,
        gohighlevelContactId: null,
        gohighlevelOpportunityId: null,
        orderGroupId: null,
        detailsStatus: "details_pending",
        createdAt: new Date("2024-10-06T12:00:00"),
        updatedAt: new Date("2024-10-06T12:00:00"),
      },
    ];

    demoOrders.forEach(order => {
      this.orders.set(order.id, order);
    });
  }

  private initializeDemoSupplierBrandings() {
    // Only add demo suppliers if none exist (preserve user-created suppliers)
    if (this.supplierBranding.size > 0) {
      return;
    }
    
    // Default password for all demo suppliers: "supplier123"
    const defaultPasswordHash = bcrypt.hashSync("supplier123", 10);
    
    const demoBrandings: SupplierBranding[] = [
      {
        id: randomUUID(),
        domain: "*.replit.dev",
        supplierId: "d2d-generic",
        supplierName: "D2D Memorial (Generic)",
        loginEmail: "admin@d2dmemorial.co.za",
        passwordHash: defaultPasswordHash,
        logoUrl: null,
        primaryColor: "#1b4f98",
        secondaryColor: "#d4e3f7",
        contactEmail: "info@d2dmemorial.co.za",
        contactPhone: "+27 11 555 9999",
        contactAddress: "123 Memorial Street\nJohannesburg, 2000",
        notificationEmails: ["ryn@royaltombstones.co.za"],
        isActive: true,
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-01"),
      },
      {
        id: randomUUID(),
        domain: "cpttombstones.co.za",
        supplierId: "elite-cpt",
        supplierName: "Cape Town Tombstones",
        loginEmail: "admin@cpttombstones.co.za",
        passwordHash: defaultPasswordHash,
        logoUrl: null,
        primaryColor: "#2C5F7F",
        secondaryColor: "#D4AF37",
        contactEmail: "info@cpttombstones.co.za",
        contactPhone: "+27 21 555 0123",
        contactAddress: "45 Victoria Road\nCape Town, 8001",
        notificationEmails: ["orders@cpttombstones.co.za", "admin@cpttombstones.co.za"],
        isActive: true,
        createdAt: new Date("2024-01-15"),
        updatedAt: new Date("2024-01-15"),
      },
      {
        id: randomUUID(),
        domain: "jhbtombstones.co.za",
        supplierId: "elite-jhb",
        supplierName: "Johannesburg Tombstones",
        loginEmail: "admin@jhbtombstones.co.za",
        passwordHash: defaultPasswordHash,
        logoUrl: null,
        primaryColor: "#8B4513",
        secondaryColor: "#FFD700",
        contactEmail: "info@jhbtombstones.co.za",
        contactPhone: "+27 11 555 0456",
        contactAddress: "78 Main Street\nJohannesburg, 2000",
        notificationEmails: ["orders@jhbtombstones.co.za", "manager@jhbtombstones.co.za"],
        isActive: true,
        createdAt: new Date("2024-02-01"),
        updatedAt: new Date("2024-02-01"),
      },
      {
        id: randomUUID(),
        domain: "durbantombstones.co.za",
        supplierId: "elite-dbn",
        supplierName: "Durban Tombstones",
        loginEmail: "admin@durbantombstones.co.za",
        passwordHash: defaultPasswordHash,
        logoUrl: null,
        primaryColor: "#1B4D3E",
        secondaryColor: "#C0C0C0",
        contactEmail: "info@durbantombstones.co.za",
        contactPhone: "+27 31 555 0789",
        contactAddress: "32 Beach Front Road\nDurban, 4001",
        notificationEmails: ["orders@durbantombstones.co.za", "sales@durbantombstones.co.za"],
        isActive: true,
        createdAt: new Date("2024-03-10"),
        updatedAt: new Date("2024-03-10"),
      },
    ];

    demoBrandings.forEach(branding => {
      this.supplierBranding.set(branding.id, branding);
    });
  }

  async getAllDesigns(): Promise<TombstoneDesign[]> {
    return Array.from(this.designs.values()).filter(design => design.isActive);
  }

  async getDesignById(id: string): Promise<TombstoneDesign | undefined> {
    return this.designs.get(id);
  }

  async getDesignsByCategory(category: string): Promise<TombstoneDesign[]> {
    return Array.from(this.designs.values()).filter(
      design => design.isActive && design.category === category
    );
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    // Generate order ID in EL-YYMMDD-NNNNN format
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const dateStr = `${year}${month}${day}`;
    const prefix = `EL-${dateStr}-`;
    
    // Find latest order for today
    const todayOrders = Array.from(this.orders.values())
      .filter(o => o.id.startsWith(prefix))
      .map(o => parseInt(o.id.split('-')[2], 10))
      .sort((a, b) => b - a);
    
    const sequence = todayOrders.length > 0 ? todayOrders[0] + 1 : 1;
    const id = `${prefix}${sequence.toString().padStart(5, '0')}`;
    
    const order: Order = {
      ...insertOrder,
      id,
      status: insertOrder.status || "pending",
      detailsStatus: "details_pending",
      paymentMethod: null,
      paymentStatus: "pending",
      payfastTransactionId: null,
      payfastPaymentId: null,
      paymentUrl: null,
      paymentCompletedAt: null,
      supplierId: insertOrder.supplierId ?? null,
      supplierName: insertOrder.supplierName ?? null,
      referralSource: insertOrder.referralSource ?? null,
      gohighlevelContactId: null,
      gohighlevelOpportunityId: null,
      orderGroupId: insertOrder.orderGroupId ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.orders.set(id, order);
    return order;
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async getAllOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async getOrdersBySupplierId(supplierId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.supplierId === supplierId);
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (order) {
      order.status = status;
      order.updatedAt = new Date();
      this.orders.set(id, order);
    }
    return order;
  }

  async updateOrderPayment(id: string, paymentData: {
    paymentMethod?: string;
    paymentStatus?: string;
    payfastTransactionId?: string;
    payfastPaymentId?: string;
    paymentUrl?: string;
    paymentCompletedAt?: string;
    supplierId?: string;
    supplierName?: string;
    referralSource?: string;
  }): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (order) {
      if (paymentData.paymentMethod !== undefined) order.paymentMethod = paymentData.paymentMethod;
      if (paymentData.paymentStatus !== undefined) order.paymentStatus = paymentData.paymentStatus;
      if (paymentData.payfastTransactionId !== undefined) order.payfastTransactionId = paymentData.payfastTransactionId;
      if (paymentData.payfastPaymentId !== undefined) order.payfastPaymentId = paymentData.payfastPaymentId;
      if (paymentData.paymentUrl !== undefined) order.paymentUrl = paymentData.paymentUrl;
      if (paymentData.paymentCompletedAt !== undefined) {
        order.paymentCompletedAt = new Date(paymentData.paymentCompletedAt);
      }
      if (paymentData.supplierId !== undefined) order.supplierId = paymentData.supplierId;
      if (paymentData.supplierName !== undefined) order.supplierName = paymentData.supplierName;
      if (paymentData.referralSource !== undefined) order.referralSource = paymentData.referralSource;
      order.updatedAt = new Date();
      this.orders.set(id, order);
    }
    return order;
  }

  async updateOrderGoHighLevelIds(id: string, gohighlevelContactId: string, gohighlevelOpportunityId: string | null): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (order) {
      order.gohighlevelContactId = gohighlevelContactId;
      order.gohighlevelOpportunityId = gohighlevelOpportunityId || null;
      order.updatedAt = new Date();
      this.orders.set(id, order);
    }
    return order;
  }

  async updateOrderDetails(id: string, details: {
    memorialDetails?: any;
    deliveryDetails?: any;
    customizations?: any;
    pricing?: any;
    detailsStatus?: string;
  }): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (order) {
      // Deep merge nested objects to preserve existing fields
      if (details.memorialDetails) {
        order.memorialDetails = { ...(order.memorialDetails || {}), ...details.memorialDetails };
      }
      if (details.deliveryDetails) {
        order.deliveryDetails = { ...(order.deliveryDetails || {}), ...details.deliveryDetails };
      }
      if (details.customizations) {
        order.customizations = { ...(order.customizations || {}), ...details.customizations };
      }
      if (details.pricing) order.pricing = details.pricing;
      if (details.detailsStatus) order.detailsStatus = details.detailsStatus;
      order.updatedAt = new Date();
      this.orders.set(id, order);
    }
    return order;
  }

  async getIncompleteOrdersByGroupId(orderGroupId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(
      order => order.orderGroupId === orderGroupId && order.detailsStatus === 'details_pending'
    );
  }

  // Order Groups - stub implementations for MemStorage (not used in production)
  async createOrderGroup(insertOrderGroup: InsertOrderGroup): Promise<OrderGroup> {
    throw new Error("Order groups not implemented in MemStorage");
  }

  async getOrderGroupById(id: string): Promise<OrderGroup | undefined> {
    throw new Error("Order groups not implemented in MemStorage");
  }

  async updateOrderGroupPayment(id: string, paymentData: any): Promise<OrderGroup | undefined> {
    throw new Error("Order groups not implemented in MemStorage");
  }

  async updateOrderGroupGoHighLevelContactId(id: string, gohighlevelContactId: string): Promise<OrderGroup | undefined> {
    throw new Error("Order groups not implemented in MemStorage");
  }

  async updateOrderGroupOverallStatus(id: string, overallStatus: string): Promise<OrderGroup | undefined> {
    throw new Error("Order groups not implemented in MemStorage");
  }

  async getIncompleteOrderGroups(): Promise<OrderGroup[]> {
    throw new Error("Order groups not implemented in MemStorage");
  }

  async updateOrderGroupReminderSent(id: string): Promise<OrderGroup | undefined> {
    throw new Error("Order groups not implemented in MemStorage");
  }

  async getOrdersByGroupId(orderGroupId: string): Promise<Order[]> {
    throw new Error("Order groups not implemented in MemStorage");
  }

  async isITNProcessed(itnId: string): Promise<boolean> {
    return this.processedITNs.has(itnId);
  }

  async markITNProcessed(itnId: string): Promise<void> {
    this.processedITNs.add(itnId);
  }

  async logPayFastITN(logData: any): Promise<void> {
    // MemStorage doesn't persist ITN logs
    console.log('PayFast ITN logged (MemStorage):', logData);
  }

  async getAllPayFastITNLogs(): Promise<any[]> {
    // MemStorage doesn't persist ITN logs
    return [];
  }

  async createSupplierBranding(insertBranding: InsertSupplierBranding): Promise<SupplierBranding> {
    const id = randomUUID();
    const now = new Date();
    const branding: SupplierBranding = {
      id,
      domain: insertBranding.domain,
      supplierId: insertBranding.supplierId,
      supplierName: insertBranding.supplierName,
      loginEmail: insertBranding.loginEmail ?? null,
      passwordHash: insertBranding.passwordHash ?? null,
      logoUrl: insertBranding.logoUrl ?? null,
      primaryColor: insertBranding.primaryColor ?? "#8B7355",
      secondaryColor: insertBranding.secondaryColor ?? "#D4AF37",
      contactEmail: insertBranding.contactEmail,
      contactPhone: insertBranding.contactPhone,
      contactAddress: insertBranding.contactAddress ?? null,
      notificationEmails: insertBranding.notificationEmails ?? [],
      isActive: insertBranding.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    };
    this.supplierBranding.set(id, branding);
    return branding;
  }

  async updateSupplierBranding(id: string, updates: Partial<InsertSupplierBranding>): Promise<SupplierBranding | undefined> {
    const branding = this.supplierBranding.get(id);
    if (branding) {
      const updated = {
        ...branding,
        ...updates,
        updatedAt: new Date(),
      };
      this.supplierBranding.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async getSupplierBrandingByDomain(domain: string): Promise<SupplierBranding | undefined> {
    return Array.from(this.supplierBranding.values()).find(branding => {
      if (!branding.isActive) return false;
      
      if (branding.domain === domain) return true;
      
      if (branding.domain.includes('*')) {
        const pattern = branding.domain.replace(/\./g, '\\.').replace(/\*/g, '.*');
        const regex = new RegExp(`^${pattern}$`);
        return regex.test(domain);
      }
      
      return false;
    });
  }

  async getSupplierBrandingById(id: string): Promise<SupplierBranding | undefined> {
    return this.supplierBranding.get(id);
  }

  async getSupplierBrandingBySupplierId(supplierId: string): Promise<SupplierBranding | undefined> {
    return Array.from(this.supplierBranding.values()).find(
      branding => branding.supplierId === supplierId && branding.isActive
    );
  }

  async getSupplierBrandingByLoginEmail(loginEmail: string): Promise<SupplierBranding | undefined> {
    return Array.from(this.supplierBranding.values()).find(
      branding => branding.loginEmail === loginEmail && branding.isActive
    );
  }

  async getAllSupplierBranding(): Promise<SupplierBranding[]> {
    return Array.from(this.supplierBranding.values());
  }

  async deleteSupplierBranding(id: string): Promise<boolean> {
    return this.supplierBranding.delete(id);
  }

  // Customization Pricing (not implemented in MemStorage - use DbStorage)
  async getAllCustomizationPricing(): Promise<CustomizationPricing[]> {
    throw new Error("Customization pricing not implemented in MemStorage. Use DbStorage.");
  }

  async getCustomizationPricingById(id: string): Promise<CustomizationPricing | undefined> {
    throw new Error("Customization pricing not implemented in MemStorage. Use DbStorage.");
  }

  async getCustomizationPricingByItemType(itemType: string): Promise<CustomizationPricing | undefined> {
    throw new Error("Customization pricing not implemented in MemStorage. Use DbStorage.");
  }

  async updateCustomizationPricing(id: string, updates: Partial<InsertCustomizationPricing>): Promise<CustomizationPricing | undefined> {
    throw new Error("Customization pricing not implemented in MemStorage. Use DbStorage.");
  }

  async createCustomizationPricing(pricing: InsertCustomizationPricing): Promise<CustomizationPricing> {
    throw new Error("Customization pricing not implemented in MemStorage. Use DbStorage.");
  }

  async deleteCustomizationPricing(id: string): Promise<boolean> {
    throw new Error("Customization pricing not implemented in MemStorage. Use DbStorage.");
  }
}

// Database-backed storage implementation
export class DbStorage implements IStorage {
  private processedITNs: Set<string> = new Set();

  // Designs
  async getAllDesigns(): Promise<TombstoneDesign[]> {
    return await db.query.tombstoneDesigns.findMany({
      where: eq(tombstoneDesigns.isActive, true),
    });
  }

  async getDesignById(id: string): Promise<TombstoneDesign | undefined> {
    return await db.query.tombstoneDesigns.findFirst({
      where: eq(tombstoneDesigns.id, id),
    });
  }

  async getDesignsByCategory(category: string): Promise<TombstoneDesign[]> {
    return await db.query.tombstoneDesigns.findMany({
      where: and(
        eq(tombstoneDesigns.isActive, true),
        eq(tombstoneDesigns.category, category)
      ),
    });
  }

  // Orders
  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    // Generate order ID in EL-YYMMDD-NNNNN format
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const dateStr = `${year}${month}${day}`;
    const prefix = `EL-${dateStr}-`;
    
    // Get the latest order for this date
    const latestOrder = await db.execute(sql`
      SELECT id FROM ${orders}
      WHERE id LIKE ${prefix + '%'}
      ORDER BY id DESC
      LIMIT 1
    `);
    
    let sequence = 1;
    if (latestOrder.rows.length > 0) {
      const lastId = latestOrder.rows[0].id as string;
      const lastSequence = parseInt(lastId.split('-')[2], 10);
      sequence = lastSequence + 1;
    }
    
    const orderId = `${prefix}${sequence.toString().padStart(5, '0')}`;
    
    // Insert order with generated ID
    const [newOrder] = await db.insert(orders).values({
      ...insertOrder,
      id: orderId,
    }).returning();
    
    return newOrder;
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    return await db.query.orders.findFirst({
      where: eq(orders.id, id),
    });
  }

  async getAllOrders(): Promise<Order[]> {
    return await db.query.orders.findMany();
  }

  async getOrdersBySupplierId(supplierId: string): Promise<Order[]> {
    return await db.query.orders.findMany({
      where: eq(orders.supplierId, supplierId),
    });
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }

  async updateOrderPayment(id: string, paymentData: {
    paymentMethod?: string;
    paymentStatus?: string;
    payfastTransactionId?: string;
    payfastPaymentId?: string;
    paymentUrl?: string;
    paymentCompletedAt?: string;
    supplierId?: string;
    supplierName?: string;
    referralSource?: string;
  }): Promise<Order | undefined> {
    const updateData: any = {
      updatedAt: new Date(),
    };
    
    if (paymentData.paymentMethod !== undefined) updateData.paymentMethod = paymentData.paymentMethod;
    if (paymentData.paymentStatus !== undefined) updateData.paymentStatus = paymentData.paymentStatus;
    if (paymentData.payfastTransactionId !== undefined) updateData.payfastTransactionId = paymentData.payfastTransactionId;
    if (paymentData.payfastPaymentId !== undefined) updateData.payfastPaymentId = paymentData.payfastPaymentId;
    if (paymentData.paymentUrl !== undefined) updateData.paymentUrl = paymentData.paymentUrl;
    if (paymentData.paymentCompletedAt !== undefined) updateData.paymentCompletedAt = new Date(paymentData.paymentCompletedAt);
    if (paymentData.supplierId !== undefined) updateData.supplierId = paymentData.supplierId;
    if (paymentData.supplierName !== undefined) updateData.supplierName = paymentData.supplierName;
    if (paymentData.referralSource !== undefined) updateData.referralSource = paymentData.referralSource;

    const [updated] = await db
      .update(orders)
      .set(updateData)
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }

  async updateOrderGoHighLevelIds(id: string, gohighlevelContactId: string, gohighlevelOpportunityId: string | null): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ 
        gohighlevelContactId, 
        gohighlevelOpportunityId: gohighlevelOpportunityId || null,
        updatedAt: new Date() 
      })
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }

  async updateOrderDetails(id: string, details: {
    memorialDetails?: any;
    deliveryDetails?: any;
    customizations?: any;
    pricing?: any;
    detailsStatus?: string;
  }): Promise<Order | undefined> {
    // First get existing order to deep-merge nested objects
    const existingOrder = await this.getOrderById(id);
    if (!existingOrder) {
      return undefined;
    }

    const updates: any = { updatedAt: new Date() };
    
    // Deep merge nested objects to preserve existing fields
    if (details.memorialDetails) {
      updates.memorialDetails = { ...(existingOrder.memorialDetails || {}), ...details.memorialDetails };
    }
    if (details.deliveryDetails) {
      updates.deliveryDetails = { ...(existingOrder.deliveryDetails || {}), ...details.deliveryDetails };
    }
    if (details.customizations) {
      updates.customizations = { ...(existingOrder.customizations || {}), ...details.customizations };
    }
    if (details.pricing) updates.pricing = details.pricing;
    if (details.detailsStatus) updates.detailsStatus = details.detailsStatus;

    const [updated] = await db
      .update(orders)
      .set(updates)
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }

  async getIncompleteOrdersByGroupId(orderGroupId: string): Promise<Order[]> {
    return await db.query.orders.findMany({
      where: and(
        eq(orders.orderGroupId, orderGroupId),
        eq(orders.detailsStatus, 'details_pending')
      ),
    });
  }

  // Order Groups
  async createOrderGroup(insertOrderGroup: InsertOrderGroup): Promise<OrderGroup> {
    const [newOrderGroup] = await db.insert(orderGroups).values(insertOrderGroup).returning();
    return newOrderGroup;
  }

  async getOrderGroupById(id: string): Promise<OrderGroup | undefined> {
    return await db.query.orderGroups.findFirst({
      where: eq(orderGroups.id, id),
    });
  }

  async updateOrderGroupPayment(id: string, paymentData: {
    paymentMethod?: string;
    paymentStatus?: string;
    payfastTransactionId?: string;
    payfastPaymentId?: string;
    paymentUrl?: string;
    paymentCompletedAt?: string;
  }): Promise<OrderGroup | undefined> {
    const updateData: any = {
      updatedAt: new Date(),
    };
    
    if (paymentData.paymentMethod !== undefined) updateData.paymentMethod = paymentData.paymentMethod;
    if (paymentData.paymentStatus !== undefined) updateData.paymentStatus = paymentData.paymentStatus;
    if (paymentData.payfastTransactionId !== undefined) updateData.payfastTransactionId = paymentData.payfastTransactionId;
    if (paymentData.payfastPaymentId !== undefined) updateData.payfastPaymentId = paymentData.payfastPaymentId;
    if (paymentData.paymentUrl !== undefined) updateData.paymentUrl = paymentData.paymentUrl;
    if (paymentData.paymentCompletedAt !== undefined) updateData.paymentCompletedAt = new Date(paymentData.paymentCompletedAt);

    const [updated] = await db
      .update(orderGroups)
      .set(updateData)
      .where(eq(orderGroups.id, id))
      .returning();
    return updated;
  }

  async updateOrderGroupGoHighLevelContactId(id: string, gohighlevelContactId: string): Promise<OrderGroup | undefined> {
    const [updated] = await db
      .update(orderGroups)
      .set({ 
        gohighlevelContactId, 
        updatedAt: new Date() 
      })
      .where(eq(orderGroups.id, id))
      .returning();
    return updated;
  }

  async updateOrderGroupOverallStatus(id: string, overallStatus: string): Promise<OrderGroup | undefined> {
    const [updated] = await db
      .update(orderGroups)
      .set({ 
        overallStatus, 
        updatedAt: new Date() 
      })
      .where(eq(orderGroups.id, id))
      .returning();
    return updated;
  }

  async getIncompleteOrderGroups(): Promise<OrderGroup[]> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const incomplete = await db
      .select()
      .from(orderGroups)
      .where(
        and(
          eq(orderGroups.overallStatus, "payment_successful"),
          lt(orderGroups.createdAt, twentyFourHoursAgo),
          or(
            isNull(orderGroups.lastReminderSentAt),
            lt(orderGroups.lastReminderSentAt, twentyFourHoursAgo)
          )
        )
      );
    
    return incomplete;
  }

  async updateOrderGroupReminderSent(id: string): Promise<OrderGroup | undefined> {
    const [updated] = await db
      .update(orderGroups)
      .set({ 
        lastReminderSentAt: new Date(),
        updatedAt: new Date() 
      })
      .where(eq(orderGroups.id, id))
      .returning();
    return updated;
  }

  async getOrdersByGroupId(orderGroupId: string): Promise<Order[]> {
    return await db.query.orders.findMany({
      where: eq(orders.orderGroupId, orderGroupId),
    });
  }

  // ITN tracking (using in-memory for now - could be moved to DB if needed)
  async isITNProcessed(itnId: string): Promise<boolean> {
    return this.processedITNs.has(itnId);
  }

  async markITNProcessed(itnId: string): Promise<void> {
    this.processedITNs.add(itnId);
  }

  // PayFast ITN Debug Logging
  async logPayFastITN(logData: {
    requestIp?: string;
    requestHeaders?: Record<string, string>;
    requestBody?: Record<string, any>;
    orderId?: string;
    validationResults?: {
      ipValidation?: { passed: boolean; clientIp?: string; normalizedIp?: string; error?: string };
      signatureValidation?: { passed: boolean; error?: string };
      dataValidation?: { passed: boolean; error?: string };
      paymentStatusValidation?: { passed: boolean; error?: string };
    };
    success: boolean;
    errorMessage?: string;
    responseStatus?: number;
  }): Promise<void> {
    try {
      await db.insert(payfastItnLogs).values({
        requestIp: logData.requestIp,
        requestHeaders: logData.requestHeaders,
        requestBody: logData.requestBody,
        orderId: logData.orderId,
        validationResults: logData.validationResults,
        success: logData.success,
        errorMessage: logData.errorMessage,
        responseStatus: logData.responseStatus,
      });
    } catch (error) {
      console.error('Failed to log PayFast ITN:', error);
      // Don't throw - logging failures should not break the payment flow
    }
  }

  async getAllPayFastITNLogs(): Promise<any[]> {
    return await db.query.payfastItnLogs.findMany({
      orderBy: (logs, { desc }) => [desc(logs.timestamp)],
      limit: 100, // Last 100 logs
    });
  }

  // Supplier Branding
  async createSupplierBranding(insertBranding: InsertSupplierBranding): Promise<SupplierBranding> {
    const [branding] = await db.insert(supplierBranding).values(insertBranding).returning();
    return branding;
  }

  async updateSupplierBranding(id: string, updates: Partial<InsertSupplierBranding>): Promise<SupplierBranding | undefined> {
    const [updated] = await db
      .update(supplierBranding)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(supplierBranding.id, id))
      .returning();
    return updated;
  }

  async getSupplierBrandingByDomain(domain: string): Promise<SupplierBranding | undefined> {
    const brandings = await db.query.supplierBranding.findMany({
      where: eq(supplierBranding.isActive, true),
    });
    
    return brandings.find(branding => {
      if (branding.domain === domain) return true;
      
      if (branding.domain.includes('*')) {
        const pattern = branding.domain.replace(/\./g, '\\.').replace(/\*/g, '.*');
        const regex = new RegExp(`^${pattern}$`);
        return regex.test(domain);
      }
      
      return false;
    });
  }

  async getSupplierBrandingById(id: string): Promise<SupplierBranding | undefined> {
    return await db.query.supplierBranding.findFirst({
      where: eq(supplierBranding.id, id),
    });
  }

  async getSupplierBrandingBySupplierId(supplierId: string): Promise<SupplierBranding | undefined> {
    return await db.query.supplierBranding.findFirst({
      where: and(
        eq(supplierBranding.supplierId, supplierId),
        eq(supplierBranding.isActive, true)
      ),
    });
  }

  async getSupplierBrandingByLoginEmail(loginEmail: string): Promise<SupplierBranding | undefined> {
    return await db.query.supplierBranding.findFirst({
      where: and(
        eq(supplierBranding.loginEmail, loginEmail),
        eq(supplierBranding.isActive, true)
      ),
    });
  }

  async getAllSupplierBranding(): Promise<SupplierBranding[]> {
    return await db.query.supplierBranding.findMany();
  }

  async deleteSupplierBranding(id: string): Promise<boolean> {
    const result = await db.delete(supplierBranding).where(eq(supplierBranding.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Customization Pricing
  async getAllCustomizationPricing(): Promise<CustomizationPricing[]> {
    return await db.query.customizationPricing.findMany({
      where: eq(customizationPricing.isActive, true),
    });
  }

  async getCustomizationPricingById(id: string): Promise<CustomizationPricing | undefined> {
    return await db.query.customizationPricing.findFirst({
      where: eq(customizationPricing.id, id),
    });
  }

  async getCustomizationPricingByItemType(itemType: string): Promise<CustomizationPricing | undefined> {
    return await db.query.customizationPricing.findFirst({
      where: and(
        eq(customizationPricing.itemType, itemType),
        eq(customizationPricing.isActive, true)
      ),
    });
  }

  async updateCustomizationPricing(id: string, updates: Partial<InsertCustomizationPricing>): Promise<CustomizationPricing | undefined> {
    const [updated] = await db
      .update(customizationPricing)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(customizationPricing.id, id))
      .returning();
    return updated;
  }

  async createCustomizationPricing(insertPricing: InsertCustomizationPricing): Promise<CustomizationPricing> {
    const [pricing] = await db.insert(customizationPricing).values(insertPricing).returning();
    return pricing;
  }

  async deleteCustomizationPricing(id: string): Promise<boolean> {
    const result = await db.delete(customizationPricing).where(eq(customizationPricing.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }
}

export const storage = new DbStorage();
