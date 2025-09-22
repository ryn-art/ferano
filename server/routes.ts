import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema, orderSummarySchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all tombstone designs
  app.get("/api/designs", async (req, res) => {
    try {
      const designs = await storage.getAllDesigns();
      res.json(designs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch designs" });
    }
  });

  // Get designs by category
  app.get("/api/designs/category/:category", async (req, res) => {
    try {
      const { category } = req.params;
      const designs = await storage.getDesignsByCategory(category);
      res.json(designs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch designs by category" });
    }
  });

  // Get specific design by ID
  app.get("/api/designs/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const design = await storage.getDesignById(id);
      
      if (!design) {
        return res.status(404).json({ message: "Design not found" });
      }
      
      res.json(design);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch design" });
    }
  });

  // Calculate pricing for customizations
  app.post("/api/pricing/calculate", async (req, res) => {
    try {
      const { designId, customizations } = req.body;
      
      const design = await storage.getDesignById(designId);
      if (!design) {
        return res.status(404).json({ message: "Design not found" });
      }

      // Calculate actual base price based on delivery method
      let actualBasePrice = design.basePrice;
      let deliveryPrice = 0;
      
      if (customizations.deliveryMethod === 'delivery') {
        // Add R1000 to base price for delivery option (R3,497 -> R4,497)
        actualBasePrice = design.basePrice + 100000; // Add R1,000 in cents
        deliveryPrice = 75000; // R750 in cents
      } else {
        // Factory pickup: use base price as-is (R3,497)
        deliveryPrice = 0;
      }

      let engravedNamePrice = 0;
      let engravedPillarsPrice = 0;
      let polishedBackPrice = 0;

      if (customizations.engravedName) engravedNamePrice = 125000; // R1,250
      if (customizations.engravedPillars) engravedPillarsPrice = 135000; // R1,350
      if (customizations.polishedBack) polishedBackPrice = 175000; // R1,750

      const totalPrice = actualBasePrice + engravedNamePrice + engravedPillarsPrice + polishedBackPrice + deliveryPrice;

      const pricing = {
        basePrice: actualBasePrice,
        engravedNamePrice,
        engravedPillarsPrice,
        polishedBackPrice,
        deliveryPrice,
        totalPrice,
      };

      res.json(pricing);
    } catch (error) {
      res.status(500).json({ message: "Failed to calculate pricing" });
    }
  });

  // Create new order
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(orderData);
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid order data", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Get order by ID
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const order = await storage.getOrderById(id);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  // Get all orders (for admin purposes)
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Update order status
  app.patch("/api/orders/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      
      const order = await storage.updateOrderStatus(id, status);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
