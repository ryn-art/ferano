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
}

export class MemStorage implements IStorage {
  private designs: Map<string, TombstoneDesign>;
  private orders: Map<string, Order>;

  constructor() {
    this.designs = new Map();
    this.orders = new Map();
    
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
}

export const storage = new MemStorage();
