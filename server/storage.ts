import { type TombstoneDesign, type Order, type InsertOrder, premiumDesigns } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Designs
  getAllDesigns(): Promise<TombstoneDesign[]>;
  getDesignById(id: string): Promise<TombstoneDesign | undefined>;
  getDesignsByCategory(category: string): Promise<TombstoneDesign[]>;
  
  // Orders
  createOrder(order: InsertOrder): Promise<Order>;
  getOrderById(id: string): Promise<Order | undefined>;
  getAllOrders(): Promise<Order[]>;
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
  
  // ITN tracking for idempotency
  isITNProcessed(itnId: string): Promise<boolean>;
  markITNProcessed(itnId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private designs: Map<string, TombstoneDesign>;
  private orders: Map<string, Order>;
  private processedITNs: Set<string>;

  constructor() {
    this.designs = new Map();
    this.orders = new Map();
    this.processedITNs = new Set();
    
    // Initialize with premium designs
    premiumDesigns.forEach(design => {
      this.designs.set(design.id, {
        ...design,
        createdAt: new Date(),
      });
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
    const id = randomUUID();
    const now = new Date();
    const order: Order = {
      ...insertOrder,
      id,
      status: insertOrder.status || "pending",
      paymentMethod: null,
      paymentStatus: "pending",
      payfastTransactionId: null,
      payfastPaymentId: null,
      paymentUrl: null,
      paymentCompletedAt: null,
      supplierId: insertOrder.supplierId ?? null,
      supplierName: insertOrder.supplierName ?? null,
      referralSource: insertOrder.referralSource ?? null,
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

  async isITNProcessed(itnId: string): Promise<boolean> {
    return this.processedITNs.has(itnId);
  }

  async markITNProcessed(itnId: string): Promise<void> {
    this.processedITNs.add(itnId);
  }
}

export const storage = new MemStorage();
