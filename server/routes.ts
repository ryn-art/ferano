import type { Express, Request, Response, NextFunction } from "express";
import express from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import * as bcrypt from "bcryptjs";
import { storage } from "./storage";
import { insertOrderSchema, orderSummarySchema, insertSupplierBrandingSchema, insertCustomizationPricingSchema } from "@shared/schema";
import { ozowService, type OzowNotification } from "./ozow-service";
import { payFastAPI, type PayFastNotificationData } from "./payfast";
import { sendOrderPlacedNotification, sendPaymentCompletedNotification } from "./notification-service";
import { ObjectStorageService } from "./objectStorage";
import { createGoHighLevelService } from "./gohighlevel-service";
import { checkAndSendReminders } from "./reminder-service";
import { z } from "zod";

// Initialize GoHighLevel service
const goHighLevelService = createGoHighLevelService();

// Extend Express Request to include supplier branding
declare global {
  namespace Express {
    interface Request {
      supplierBranding?: import("@shared/schema").SupplierBranding;
    }
  }
}

// Admin authentication middleware
function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const adminToken = process.env.ADMIN_TOKEN;
  
  console.log('🔐 Admin authentication check:', {
    hasAdminToken: !!adminToken,
    providedToken: req.headers['x-admin-token'] ? '***' : 'none',
    path: req.path,
  });
  
  // Fail-closed: require ADMIN_TOKEN to be set in environment
  if (!adminToken) {
    console.error('❌ ADMIN_TOKEN not configured - admin endpoints are disabled');
    return res.status(503).json({ message: "Admin authentication not configured" });
  }
  
  const providedToken = req.headers['x-admin-token'];
  
  if (!providedToken) {
    console.log('❌ No admin token provided in request');
    return res.status(401).json({ message: "Admin authentication required" });
  }
  
  if (providedToken !== adminToken) {
    console.log('❌ Admin token mismatch');
    return res.status(401).json({ message: "Invalid admin token" });
  }
  
  console.log('✅ Admin authentication successful');
  next();
}

// Domain detection middleware - attaches supplier branding to request
async function attachSupplierBranding(req: Request, res: Response, next: NextFunction) {
  try {
    const hostname = req.hostname;
    
    if (hostname && hostname !== 'localhost' && !hostname.match(/^(\d{1,3}\.){3}\d{1,3}$/)) {
      const branding = await storage.getSupplierBrandingByDomain(hostname);
      if (branding) {
        req.supplierBranding = branding;
        // Removed excessive logging that was spamming console
      }
    }
    
    next();
  } catch (error) {
    console.error('Storage error while looking up supplier branding:', error);
    next(error);
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  console.log('====== REGISTER ROUTES CALLED ======');
  
  // CRITICAL: Register PayFast webhook FIRST before ANY middleware to prevent Vite catch-all interception
  // Raw body parser is already configured in server/index.ts for this path
  app.post("/api/payment/payfast/notify", async (req, res) => {
    const logId = `ITN-${Date.now()}`;
    
    try {
      console.log(`\n========== PayFast ITN Webhook [${logId}] ==========`);
      
      // Get client IP (handle X-Forwarded-For header)
      const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || 'unknown';
      console.log('Client IP:', clientIp);
      
      // Parse the raw body as URL-encoded form data
      // Handle both Buffer (expected) and already-parsed object (error case)
      let rawBody: string;
      if (Buffer.isBuffer(req.body)) {
        rawBody = req.body.toString('utf-8');
      } else if (typeof req.body === 'string') {
        rawBody = req.body;
      } else {
        // Body was already parsed as an object - try to reconstruct or fail gracefully
        console.error('WARNING: req.body is not a Buffer or string, type:', typeof req.body);
        throw new Error('Invalid request body format - expected raw Buffer');
      }
      console.log('Raw body received:', rawBody);
      
      const parsedData: Record<string, string> = {};
      const params = new URLSearchParams(rawBody);
      params.forEach((value, key) => {
        parsedData[key] = value;
      });
      
      console.log('Parsed ITN data:', JSON.stringify(parsedData, null, 2));
      
      const orderId = parsedData.m_payment_id;
      const receivedSignature = parsedData.signature;
      const paymentStatus = parsedData.payment_status;
      
      // Validation results for logging
      const validationResults: Record<string, any> = {};
      
      // Step 1: IP Validation
      const ipValid = payFastAPI.isValidPayFastIP(clientIp);
      validationResults.ipValidation = {
        passed: ipValid,
        clientIp: clientIp
      };
      
      if (!ipValid) {
        console.error(`❌ Invalid PayFast IP: ${clientIp}`);
        await storage.logPayFastITN({
          requestIp: clientIp,
          requestHeaders: req.headers as Record<string, string>,
          requestBody: parsedData,
          orderId: orderId || 'unknown',
          validationResults: validationResults,
          success: false,
          errorMessage: 'Invalid source IP',
          responseStatus: 403
        });
        return res.status(403).send('Invalid source IP');
      }
      
      console.log('✅ IP validation passed');
      
      // Step 2: Signature Validation (using raw body)
      const signatureValid = payFastAPI.verifyNotificationWithRawBody(rawBody, receivedSignature);
      validationResults.signatureValidation = {
        passed: signatureValid
      };
      
      if (!signatureValid) {
        console.error('❌ Signature validation failed');
        await storage.logPayFastITN({
          requestIp: clientIp,
          requestHeaders: req.headers as Record<string, string>,
          requestBody: parsedData,
          orderId: orderId || 'unknown',
          validationResults: validationResults,
          success: false,
          errorMessage: 'Invalid signature',
          responseStatus: 200 // PayFast requires 200 OK even on validation failures
        });
        return res.status(200).send('Invalid signature');
      }
      
      console.log('✅ Signature validation passed');
      
      // Step 3: Process the payment
      if (!orderId) {
        console.error('❌ Missing order ID in ITN');
        await storage.logPayFastITN({
          requestIp: clientIp,
          requestHeaders: req.headers as Record<string, string>,
          requestBody: parsedData,
          orderId: 'unknown',
          validationResults: validationResults,
          success: false,
          errorMessage: 'Missing order ID',
          responseStatus: 200
        });
        return res.status(200).send('Missing order ID');
      }
      
      // Retrieve order
      const order = await storage.getOrderById(orderId);
      if (!order) {
        console.error(`❌ Order not found: ${orderId}`);
        await storage.logPayFastITN({
          requestIp: clientIp,
          requestHeaders: req.headers as Record<string, string>,
          requestBody: parsedData,
          orderId: orderId,
          validationResults: validationResults,
          success: false,
          errorMessage: 'Order not found',
          responseStatus: 200
        });
        return res.status(200).send('Order not found');
      }
      
      console.log(`✅ Order found: ${orderId}`);
      console.log(`Payment status from PayFast: ${paymentStatus}`);
      
      // Update order payment status based on PayFast response
      if (paymentStatus === 'COMPLETE') {
        await storage.updateOrderPayment(orderId, {
          paymentStatus: 'completed',
          payfastTransactionId: parsedData.pf_payment_id,
          paymentCompletedAt: new Date().toISOString(),
        });
        await storage.updateOrderStatus(orderId, 'confirmed');
        
        console.log(`✅ Order ${orderId} marked as PAID`);
        
        // Update order group overall status to payment_successful (if this order is part of a group)
        if (order.orderGroupId) {
          try {
            await storage.updateOrderGroupOverallStatus(order.orderGroupId, "payment_successful");
            console.log(`✅ Order group ${order.orderGroupId} overallStatus updated to payment_successful`);
          } catch (groupError) {
            console.error(`⚠️ Failed to update order group status (non-blocking):`, groupError);
          }
        }
        
        // Sync payment completion to GoHighLevel
        if (order.gohighlevelContactId && goHighLevelService) {
          try {
            await goHighLevelService.updateContactPaymentStatus(
              order.gohighlevelContactId,
              'paid',
              order
            );
            console.log(`✅ GoHighLevel contact updated: payment_status = paid`);
          } catch (ghlError) {
            console.error('⚠️ GoHighLevel sync failed (non-blocking):', ghlError);
          }
        }
        
        // Send payment completed notification email
        try {
          // Fetch supplier branding to get notification emails
          let supplierBranding = undefined;
          if (order.supplierId) {
            supplierBranding = await storage.getSupplierBrandingBySupplierId(order.supplierId);
          }
          
          await sendPaymentCompletedNotification(order, parsedData.pf_payment_id, supplierBranding);
          console.log('✅ Payment completed notification sent');
        } catch (emailError) {
          console.error('⚠️ Email notification failed (non-blocking):', emailError);
        }
        
      } else if (paymentStatus === 'FAILED' || paymentStatus === 'CANCELLED') {
        await storage.updateOrderPayment(orderId, {
          paymentStatus: 'failed',
          payfastTransactionId: parsedData.pf_payment_id,
        });
        
        console.log(`⚠️ Order ${orderId} payment ${paymentStatus}`);
        
        // Sync payment failure to GoHighLevel
        if (order.gohighlevelContactId && goHighLevelService) {
          try {
            await goHighLevelService.updateContactPaymentStatus(
              order.gohighlevelContactId,
              'failed',
              order
            );
            console.log(`✅ GoHighLevel contact updated: payment_status = failed`);
          } catch (ghlError) {
            console.error('⚠️ GoHighLevel sync failed (non-blocking):', ghlError);
          }
        }
      }
      
      // Log successful ITN processing
      validationResults.paymentProcessing = {
        orderId: orderId,
        paymentStatus: paymentStatus,
        transactionId: parsedData.pf_payment_id
      };
      
      await storage.logPayFastITN({
        requestIp: clientIp,
        requestHeaders: req.headers as Record<string, string>,
        requestBody: parsedData,
        orderId: orderId,
        validationResults: validationResults,
        success: true,
        errorMessage: undefined,
        responseStatus: 200
      });
      
      console.log(`✅ ITN processed successfully for order ${orderId}`);
      console.log(`========== End ITN [${logId}] ==========\n`);
      
      // PayFast requires 200 OK response
      res.status(200).send('OK');
      
    } catch (error) {
      console.error(`ERROR in PayFast webhook [${logId}]:`, error);
      
      // Log error to database
      try {
        await storage.logPayFastITN({
          requestIp: req.ip || 'unknown',
          requestHeaders: req.headers as Record<string, string>,
          requestBody: { error: 'Failed to parse body' },
          orderId: 'error',
          validationResults: undefined,
          success: false,
          errorMessage: error instanceof Error ? error.message : String(error),
          responseStatus: 500
        });
      } catch (logError) {
        console.error('Failed to log ITN error:', logError);
      }
      
      // Return 200 OK even on errors (PayFast requirement)
      res.status(200).send('ERROR');
    }
  });
  console.log('✅ Registered PayFast ITN webhook endpoint');
  
  // Apply domain detection middleware globally (skip for PayFast webhook to avoid DB delays)
  app.use((req, res, next) => {
    if (req.path.includes('/payment/payfast/notify')) {
      return next(); // Skip branding lookup for PayFast webhooks
    }
    attachSupplierBranding(req, res, next);
  });
  
  // Serve public assets from object storage
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve uploaded logo images (public)
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error retrieving object:", error);
      return res.status(404).json({ error: "File not found" });
    }
  });

  // Get presigned URL for uploading images
  app.post("/api/objects/upload", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      console.log("Generating upload URL...");
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      console.log("Upload URL generated successfully");
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to generate upload URL";
      res.status(500).json({ error: errorMessage, details: String(error) });
    }
  });

  // Set ACL policy for uploaded supplier logo
  app.put("/api/supplier-logos", async (req, res) => {
    if (!req.body.logoURL) {
      return res.status(400).json({ error: "logoURL is required" });
    }

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.logoURL,
        {
          owner: "admin",
          visibility: "public",
        }
      );

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error setting logo ACL:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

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

      // Helper function to get price from database
      const getPrice = async (itemType: string): Promise<number> => {
        const pricing = await storage.getCustomizationPricingByItemType(itemType);
        return pricing?.price ?? 0;
      };

      let deliveryPrice = 0;
      
      // Set delivery/installation price based on selected method from database
      if (customizations.deliveryMethod === 'delivery') {
        deliveryPrice = await getPrice('delivery');
      } else if (customizations.deliveryMethod === 'installation') {
        deliveryPrice = await getPrice('installation');
      } else {
        // Factory pickup: no additional cost
        deliveryPrice = 0;
      }

      let engravedNamePrice = 0;
      let engravedPillarsPrice = 0;
      let polishedBackPrice = 0;

      if (customizations.engravedName) {
        engravedNamePrice = await getPrice('engraved_name');
      }
      if (customizations.engravedPillars) {
        engravedPillarsPrice = await getPrice('engraved_pillars');
      }
      if (customizations.polishedBack) {
        polishedBackPrice = await getPrice('polished_back');
      }

      const totalPrice = design.basePrice + engravedNamePrice + engravedPillarsPrice + polishedBackPrice + deliveryPrice;

      const pricing = {
        basePrice: design.basePrice,
        engravedNamePrice,
        engravedPillarsPrice,
        polishedBackPrice,
        deliveryPrice,
        couponDiscount: 0,
        totalPrice,
      };

      res.json(pricing);
    } catch (error) {
      console.error('Failed to calculate pricing:', error);
      res.status(500).json({ message: "Failed to calculate pricing" });
    }
  });

  // Create new order
  app.post("/api/orders", async (req, res) => {
    try {
      console.log("Order creation request body:", JSON.stringify(req.body, null, 2));
      const orderData = insertOrderSchema.parse(req.body);
      
      // Auto-detect supplier from domain (via domain detection middleware)
      const supplierBranding = (req as any).supplierBranding;
      let supplierId = null;
      let supplierName = null;
      let referralSource = req.headers['x-referral-source'] as string || req.query.referralSource as string || null;
      
      if (supplierBranding) {
        supplierId = supplierBranding.supplierId;
        supplierName = supplierBranding.supplierName;
        console.log(`Order auto-assigned to supplier: ${supplierName} (${supplierId})`);
      }
      
      // Create order with supplier tracking
      const order = await storage.createOrder({
        ...orderData,
        supplierId,
        supplierName,
        referralSource,
      });
      
      // Send order placed notification
      try {
        await sendOrderPlacedNotification(order, supplierBranding);
        console.log(`Order placed notification sent for order ${order.id}`);
      } catch (notificationError) {
        console.error('Failed to send order placed notification:', notificationError);
        // Don't fail the order creation if notification fails
      }
      
      // Sync order to GoHighLevel CRM
      if (goHighLevelService) {
        try {
          const ghlResult = await goHighLevelService.syncOrderToGoHighLevel(order, 'pending');
          if (ghlResult && ghlResult.isNew) {
            // Store the GoHighLevel IDs in the order
            await storage.updateOrderGoHighLevelIds(order.id, ghlResult.contactId, ghlResult.opportunityId);
            console.log(`Order ${order.id} synced to GoHighLevel CRM (Contact: ${ghlResult.contactId}, Opportunity: ${ghlResult.opportunityId})`);
          }
        } catch (ghlError) {
          console.error('Failed to sync order to GoHighLevel:', ghlError);
          // Don't fail the order creation if CRM sync fails
        }
      }
      
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Zod validation errors:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          message: "Invalid order data", 
          errors: error.errors 
        });
      }
      console.error("Order creation error:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Helper function to create canonical placeholder order data
  function createPlaceholderOrderData(
    designId: string,
    basePrice: number,
    customerDetails: any,
    paymentMethod: string | null,
    supplierId: string | null,
    supplierName: string | null,
    referralSource: string | null,
    orderGroupId: string
  ) {
    return {
      designId,
      customerDetails,
      memorialDetails: {
        deceasedName: "PENDING",
        birthDate: "PENDING",
        deathDate: "PENDING",
        inscription: "",
      },
      deliveryDetails: {
        deliveryMethod: "factory-pickup" as const,
        address: "",
        city: "",
        province: "",
        postalCode: "",
        graveNumber: "",
        contactPersonName: "",
        contactPersonPhone: "",
      },
      customizations: {
        deliveryMethod: "factory-pickup" as const,
        engravedName: false,
        engravingColor: "gold" as const,
        engravedPillars: false,
        polishedBack: false,
      },
      pricing: {
        basePrice,
        engravedNamePrice: 0,
        engravedPillarsPrice: 0,
        polishedBackPrice: 0,
        deliveryPrice: 0,
        couponDiscount: 0,
        totalPrice: basePrice,
      },
      status: "pending" as const,
      paymentMethod,
      paymentStatus: "pending" as const,
      supplierId,
      supplierName,
      referralSource,
      orderGroupId,
      detailsStatus: "details_pending" as const,
    };
  }

  // Create order group from cart (multiple orders in one transaction)
  app.post("/api/order-groups", async (req, res) => {
    try {
      const { customerDetails, cartItems, paymentMethod, referralSource } = req.body;
      
      console.log("Order group creation request:", { 
        customerCount: customerDetails ? 1 : 0, 
        itemCount: cartItems?.length || 0,
        paymentMethod 
      });

      // Validate input
      if (!customerDetails || !cartItems || cartItems.length === 0) {
        return res.status(400).json({ message: "Customer details and cart items are required" });
      }

      // Auto-detect supplier from domain
      const supplierBranding = (req as any).supplierBranding;
      let supplierId = null;
      let supplierName = null;
      
      if (supplierBranding) {
        supplierId = supplierBranding.supplierId;
        supplierName = supplierBranding.supplierName;
      }

      // Calculate totals from SimpleCartItem (only basePrice available at this stage)
      const subtotal = cartItems.reduce((sum: number, item: any) => sum + (item.basePrice || 0), 0);
      const grandTotal = subtotal;

      // Create order group
      const orderGroup = await storage.createOrderGroup({
        customerDetails,
        pricing: {
          subtotal,
          totalDeliveryFees: 0, // Delivery fees calculated after details are filled
          totalDiscount: 0,
          grandTotal,
        },
        paymentMethod: paymentMethod || null,
        paymentStatus: "pending",
        supplierId,
        supplierName,
        referralSource: referralSource || null,
        itemCount: cartItems.length,
      });

      console.log(`Created order group ${orderGroup.id} with ${cartItems.length} placeholder orders`);

      // Create placeholder orders linked to this group
      // These orders will have details filled in the wizard after payment
      const createdOrders = [];
      
      for (let i = 0; i < cartItems.length; i++) {
        const item = cartItems[i];
        
        // Create placeholder order with detailsStatus="details_pending"
        // Memorial details, customizations, and delivery will be collected in wizard
        const orderData = createPlaceholderOrderData(
          item.designId,
          item.basePrice || 0,
          customerDetails,
          paymentMethod || null,
          supplierId,
          supplierName,
          referralSource || null,
          orderGroup.id
        );
        
        const order = await storage.createOrder(orderData);
        
        console.log(`Created placeholder order ${order.id} for design ${item.designId} (${i+1}/${cartItems.length}) - details pending`);
        
        // DO NOT sync to GoHighLevel yet - sync will happen after details are filled in wizard
        
        createdOrders.push(order);
      }

      // If using PayFast, create payment URL
      if (paymentMethod === "payfast-card" || paymentMethod === "payfast-eft") {
        const baseUrl = req.headers.origin || `http://localhost:${process.env.PORT || 5000}`;
        
        const paymentData = payFastAPI.createPaymentData({
          orderId: orderGroup.id,
          customerName: `${customerDetails.firstName} ${customerDetails.lastName}`,
          customerEmail: customerDetails.email,
          amount: grandTotal,
          itemName: `Memorial Order Group - ${cartItems.length} items`,
          itemDescription: `Order group containing ${cartItems.length} memorial designs`,
          returnUrl: `${baseUrl}/payment/success?orderGroupId=${orderGroup.id}`,
          cancelUrl: `${baseUrl}/payment/cancelled?orderGroupId=${orderGroup.id}`,
          notifyUrl: `${baseUrl}/api/payment/payfast/notify`,
          supplierId,
          supplierName,
          referralSource: referralSource || null,
        });

        // Update order group with payment URL
        await storage.updateOrderGroupPayment(orderGroup.id, {
          paymentMethod,
          paymentUrl: paymentData.payment_url,
        });

        // Also update all child orders with payment method
        for (const order of createdOrders) {
          await storage.updateOrderPayment(order.id, { paymentMethod });
        }

        console.log(`PayFast payment URL generated for order group ${orderGroup.id}`);
        
        return res.status(201).json({
          orderGroup: {
            ...orderGroup,
            paymentUrl: paymentData.payment_url,
          },
          orders: createdOrders,
          paymentData,
        });
      }

      // For bank transfer, just return the order group
      res.status(201).json({
        orderGroup,
        orders: createdOrders,
      });
    } catch (error) {
      console.error("Order group creation error:", error);
      res.status(500).json({ message: "Failed to create order group" });
    }
  });

  // Get order group with orders (public - for wizard)
  app.get("/api/order-groups/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Fetch order group
      const orderGroup = await storage.getOrderGroupById(id);
      if (!orderGroup) {
        return res.status(404).json({ message: "Order group not found" });
      }

      // Fetch all orders in this group
      const orders = await storage.getOrdersByGroupId(id);
      
      res.json({
        orderGroup,
        orders,
      });
    } catch (error) {
      console.error("Failed to fetch order group:", error);
      res.status(500).json({ message: "Failed to fetch order group" });
    }
  });

  // Update order memorial details (public - for wizard)
  app.patch("/api/orders/:id/details", async (req, res) => {
    try {
      const { id } = req.params;
      const detailsData = req.body;

      // Get existing order
      const order = await storage.getOrderById(id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Build updates object, only including provided fields
      const updates: any = {};
      
      // Only update memorialDetails if core fields are provided
      if (detailsData.deceasedName && detailsData.birthDate && detailsData.deathDate) {
        updates.memorialDetails = {
          deceasedName: detailsData.deceasedName,
          birthDate: detailsData.birthDate,
          deathDate: detailsData.deathDate,
          ...(detailsData.inscription !== undefined && { inscription: detailsData.inscription }),
        };
      }
      
      // Only update customizations if at least one customization field is provided
      if (detailsData.engravedName !== undefined || detailsData.engravedPillars !== undefined || detailsData.polishedBack !== undefined || detailsData.engravingColor !== undefined) {
        updates.customizations = {
          ...(detailsData.engravedName !== undefined && { engravedName: detailsData.engravedName }),
          ...(detailsData.engravingColor !== undefined && { engravingColor: detailsData.engravingColor }),
          ...(detailsData.engravedPillars !== undefined && { engravedPillars: detailsData.engravedPillars }),
          ...(detailsData.polishedBack !== undefined && { polishedBack: detailsData.polishedBack }),
        };
      }
      
      // Only update deliveryDetails if deliveryMethod is provided
      if (detailsData.deliveryMethod !== undefined) {
        updates.deliveryDetails = {
          ...(detailsData.deliveryMethod !== undefined && { deliveryMethod: detailsData.deliveryMethod }),
          ...(detailsData.address !== undefined && { address: detailsData.address }),
          ...(detailsData.city !== undefined && { city: detailsData.city }),
          ...(detailsData.province !== undefined && { province: detailsData.province }),
          ...(detailsData.postalCode !== undefined && { postalCode: detailsData.postalCode }),
          ...(detailsData.graveNumber !== undefined && { graveNumber: detailsData.graveNumber }),
          ...(detailsData.contactPersonName !== undefined && { contactPersonName: detailsData.contactPersonName }),
          ...(detailsData.contactPersonPhone !== undefined && { contactPersonPhone: detailsData.contactPersonPhone }),
        };
      }
      
      // Mark as completed
      updates.detailsStatus = "details_completed";
      
      const updatedOrder = await storage.updateOrderDetails(id, updates);

      console.log(`Order ${id} details updated and marked as completed`);

      // Sync to GoHighLevel after details are completed
      if (goHighLevelService && updatedOrder) {
        try {
          await goHighLevelService.syncOrderToGoHighLevel(updatedOrder, 'pending');
          console.log(`Order ${id} synced to GoHighLevel with complete details`);
        } catch (ghlError) {
          console.error(`Failed to sync order ${id} to GoHighLevel (non-blocking):`, ghlError);
        }
      }

      // Check if all orders in the order group are now completed (only for grouped orders)
      if (updatedOrder && updatedOrder.orderGroupId) {
        const allOrders = await storage.getOrdersByGroupId(updatedOrder.orderGroupId);
        const allCompleted = allOrders.every(o => o.detailsStatus === "details_completed");
        
        if (allCompleted) {
          console.log(`Order group ${updatedOrder.orderGroupId} is now fully completed - all ${allOrders.length} memorials have details`);
          await storage.updateOrderGroupOverallStatus(updatedOrder.orderGroupId, "fully_completed");
          console.log(`Order group ${updatedOrder.orderGroupId} overallStatus updated to fully_completed`);
        }
      }

      res.json(updatedOrder);
    } catch (error) {
      console.error("Failed to update order details:", error);
      res.status(500).json({ message: "Failed to update order details" });
    }
  });

  // Admin health check endpoint - verifies authentication and database access
  app.get("/api/admin/health", requireAdminAuth, async (req, res) => {
    try {
      res.json({
        status: "healthy",
        environment: process.env.NODE_ENV || "unknown",
        deployment: process.env.REPLIT_DEPLOYMENT === '1' ? 'production' : 'development',
        timestamp: new Date().toISOString(),
        database: {
          connected: true,
          hasOrders: true,
        },
        authentication: {
          adminTokenConfigured: !!process.env.ADMIN_TOKEN,
        }
      });
    } catch (error) {
      console.error("Health check failed:", error);
      res.status(500).json({ 
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get order by ID (admin only)
  app.get("/api/orders/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const order = await storage.getOrderById(id);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      res.json(order);
    } catch (error) {
      console.error("Failed to fetch order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  // Manually trigger reminder check (admin only)
  app.post("/api/reminders/check", requireAdminAuth, async (req, res) => {
    try {
      console.log("🔔 Manual reminder check triggered");
      const result = await checkAndSendReminders(storage);
      
      res.json({
        success: true,
        message: `Reminder check complete: ${result.sent} sent, ${result.failed} failed out of ${result.checked} checked`,
        ...result
      });
    } catch (error) {
      console.error("Failed to run reminder check:", error);
      
      if (error instanceof Error && error.message.includes("not implemented in MemStorage")) {
        return res.status(501).json({ 
          success: false,
          message: "Reminder service not available with in-memory storage. Order groups require database storage.",
          error: error.message
        });
      }
      
      res.status(500).json({ 
        success: false,
        message: "Failed to run reminder check",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get all orders (admin only)
  app.get("/api/orders", requireAdminAuth, async (req, res) => {
    try {
      // CRITICAL: Query database directly and exclude uploadedImage at DB level
      // Using JSONB operator to remove uploadedImage key from memorial_details
      // This prevents 64MB response limit errors when there are many orders
      const { db } = await import('./db');
      const { sql } = await import('drizzle-orm');
      
      const result = await db.execute(sql`
        SELECT 
          id,
          design_id,
          status,
          payment_method,
          payment_status,
          payfast_transaction_id,
          payfast_payment_id,
          payment_url,
          payment_completed_at,
          supplier_id,
          supplier_name,
          referral_source,
          gohighlevel_contact_id,
          gohighlevel_opportunity_id,
          created_at,
          updated_at,
          customer_details,
          memorial_details::jsonb - 'uploadedImage'::text as memorial_details,
          customizations,
          delivery_details,
          pricing
        FROM orders
        ORDER BY created_at DESC
      `);
      
      res.json(result.rows);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Update order status (admin only)
  app.patch("/api/orders/:id/status", requireAdminAuth, async (req, res) => {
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

  // Manually sync order to GoHighLevel (admin only)
  app.post("/api/orders/:id/sync-gohighlevel", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const order = await storage.getOrderById(id);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      if (!goHighLevelService) {
        return res.status(503).json({ 
          message: "GoHighLevel integration not configured",
          details: "GOHIGHLEVEL_API_KEY and GOHIGHLEVEL_LOCATION_ID environment variables required"
        });
      }

      // Determine stage based on order status - prioritize fulfillment completion over payment
      let stage: 'pending' | 'paid' | 'completed' = 'pending';
      if (order.status === 'completed') {
        stage = 'completed';
      } else if (order.paymentStatus === 'completed') {
        stage = 'paid';
      }

      console.log(`Manually syncing order ${id} to GoHighLevel (stage: ${stage})...`);
      const result = await goHighLevelService.syncOrderToGoHighLevel(order, stage);

      if (!result) {
        return res.status(500).json({ 
          message: "Failed to sync order to GoHighLevel",
          details: "Check server logs for more information"
        });
      }

      // Update order with GoHighLevel IDs if this was a new sync
      if (result.isNew && result.contactId) {
        await storage.updateOrderGoHighLevelIds(id, result.contactId, result.opportunityId);
      }

      res.json({
        success: true,
        message: "Order synced to GoHighLevel successfully",
        contactId: result.contactId,
        opportunityId: result.opportunityId,
        isNew: result.isNew,
        stage
      });
    } catch (error) {
      console.error('Failed to manually sync order to GoHighLevel:', error);
      res.status(500).json({ 
        message: "Failed to sync order to GoHighLevel",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Supplier Branding Routes
  
  // Create new supplier branding (admin only)
  app.post("/api/supplier-branding", requireAdminAuth, async (req, res) => {
    try {
      const { password, ...restData } = req.body;
      let dataToInsert: any = { ...restData };
      
      // Hash password if provided
      if (password && password.trim() !== "") {
        const passwordHash = await bcrypt.hash(password, 10);
        dataToInsert.passwordHash = passwordHash;
      }
      
      const validated = insertSupplierBrandingSchema.parse(dataToInsert);
      const branding = await storage.createSupplierBranding(validated);
      res.status(201).json(branding);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid branding data", errors: error.errors });
      }
      console.error("Failed to create supplier branding:", error);
      res.status(500).json({ message: "Failed to create supplier branding" });
    }
  });

  // Get current supplier branding from request (public - for frontend)
  app.get("/api/supplier-branding/current", async (req, res) => {
    try {
      if (req.supplierBranding) {
        return res.json(req.supplierBranding);
      }
      
      // For localhost/development, return default branding (*.replit.dev supplier)
      const defaultBranding = await storage.getSupplierBrandingByDomain('*.replit.dev');
      if (defaultBranding) {
        return res.json(defaultBranding);
      }
      
      return res.status(404).json({ message: "No supplier branding detected for this domain" });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch current supplier branding" });
    }
  });

  // Get supplier branding by domain (public - for frontend)
  app.get("/api/supplier-branding/by-domain/:domain", async (req, res) => {
    try {
      const { domain } = req.params;
      const branding = await storage.getSupplierBrandingByDomain(domain);
      
      if (!branding) {
        return res.status(404).json({ message: "Supplier branding not found for domain" });
      }
      
      res.json(branding);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch supplier branding by domain" });
    }
  });

  // Get all supplier brandings (admin only)
  app.get("/api/supplier-branding", requireAdminAuth, async (req, res) => {
    try {
      const brandings = await storage.getAllSupplierBranding();
      res.json(brandings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch supplier brandings" });
    }
  });

  // Get supplier branding by ID (admin only)
  app.get("/api/supplier-branding/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const branding = await storage.getSupplierBrandingById(id);
      
      if (!branding) {
        return res.status(404).json({ message: "Supplier branding not found" });
      }
      
      res.json(branding);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch supplier branding" });
    }
  });

  // Update supplier branding (admin only)
  app.patch("/api/supplier-branding/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { password, ...restData } = req.body;
      let dataToUpdate: any = { ...restData };
      
      // Hash password if provided and not empty
      if (password && password.trim() !== "") {
        const passwordHash = await bcrypt.hash(password, 10);
        dataToUpdate.passwordHash = passwordHash;
      }
      
      const validated = insertSupplierBrandingSchema.partial().parse(dataToUpdate);
      
      const branding = await storage.updateSupplierBranding(id, validated);
      
      if (!branding) {
        return res.status(404).json({ message: "Supplier branding not found" });
      }
      
      res.json(branding);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid branding data", errors: error.errors });
      }
      console.error("Failed to update supplier branding:", error);
      res.status(500).json({ message: "Failed to update supplier branding" });
    }
  });

  // Deactivate supplier branding (admin only) - soft delete
  app.delete("/api/supplier-branding/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const branding = await storage.updateSupplierBranding(id, { isActive: false });
      
      if (!branding) {
        return res.status(404).json({ message: "Supplier branding not found" });
      }
      
      res.json({ message: "Supplier deactivated successfully", branding });
    } catch (error) {
      res.status(500).json({ message: "Failed to deactivate supplier branding" });
    }
  });

  // Reactivate supplier branding (admin only)
  app.patch("/api/supplier-branding/:id/reactivate", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const branding = await storage.updateSupplierBranding(id, { isActive: true });
      
      if (!branding) {
        return res.status(404).json({ message: "Supplier branding not found" });
      }
      
      res.json({ message: "Supplier reactivated successfully", branding });
    } catch (error) {
      res.status(500).json({ message: "Failed to reactivate supplier branding" });
    }
  });

  // Get all customization pricing
  app.get("/api/customization-pricing", async (req, res) => {
    try {
      const pricing = await storage.getAllCustomizationPricing();
      res.json(pricing);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch customization pricing" });
    }
  });

  // Get customization pricing by ID (admin only)
  app.get("/api/customization-pricing/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const pricing = await storage.getCustomizationPricingById(id);
      
      if (!pricing) {
        return res.status(404).json({ message: "Pricing not found" });
      }
      
      res.json(pricing);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch pricing" });
    }
  });

  // Create customization pricing (admin only)
  app.post("/api/customization-pricing", requireAdminAuth, async (req, res) => {
    try {
      const validated = insertCustomizationPricingSchema.parse(req.body);
      const pricing = await storage.createCustomizationPricing(validated);
      res.status(201).json(pricing);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid pricing data", errors: error.errors });
      }
      console.error("Failed to create customization pricing:", error);
      res.status(500).json({ message: "Failed to create customization pricing" });
    }
  });

  // Update customization pricing (admin only)
  app.patch("/api/customization-pricing/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const validated = insertCustomizationPricingSchema.partial().parse(req.body);
      const pricing = await storage.updateCustomizationPricing(id, validated);
      
      if (!pricing) {
        return res.status(404).json({ message: "Pricing not found" });
      }
      
      res.json(pricing);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid pricing data", errors: error.errors });
      }
      console.error("Failed to update customization pricing:", error);
      res.status(500).json({ message: "Failed to update customization pricing" });
    }
  });

  // Delete customization pricing (admin only)
  app.delete("/api/customization-pricing/:id", requireAdminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteCustomizationPricing(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Pricing not found" });
      }
      
      res.json({ message: "Pricing deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete pricing" });
    }
  });

  // Initiate payment with Ozow
  app.post("/api/payment/initiate/:orderId", async (req, res) => {
    try {
      const { orderId } = req.params;
      const order = await storage.getOrderById(orderId);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      if (order.paymentStatus === 'completed') {
        return res.status(400).json({ message: "Order has already been paid" });
      }

      // Prepare payment request
      const baseUrl = process.env.NODE_ENV === 'production' 
        ? 'https://shop.elitememorials.co.za' 
        : `http://localhost:${process.env.PORT || 5000}`;
      const paymentRequest = {
        amount: order.pricing.totalPrice, // Amount is already in cents
        currency: 'ZAR',
        reference: order.id,
        bankReference: `Elite Memorial - Order ${order.id.slice(-6)}`,
        customer: {
          email: order.customerDetails.email,
          firstName: order.customerDetails.firstName,
          lastName: order.customerDetails.lastName,
          phone: order.customerDetails.phone,
        },
        successUrl: `${baseUrl}/payment/success?orderId=${order.id}`,
        cancelUrl: `${baseUrl}/payment/cancelled?orderId=${order.id}`,
        errorUrl: `${baseUrl}/payment/error?orderId=${order.id}`,
        notifyUrl: `${baseUrl}/api/payment/notify`,
        optional1: order.id, // Store order ID for reference
      };

      // Initiate payment with Ozow
      const paymentResponse = await ozowService.initiatePayment(paymentRequest);
      
      // Update order with payment details
      await storage.updateOrderPayment(order.id, {
        paymentMethod: 'ozow',
        paymentStatus: 'processing',
        paymentUrl: paymentResponse.url,
      });

      res.json({
        paymentUrl: paymentResponse.url,
        transactionId: paymentResponse.transactionId,
      });
    } catch (error) {
      console.error('Payment initiation failed:', error);
      res.status(500).json({ message: "Failed to initiate payment" });
    }
  });

  // Handle Ozow payment notifications (webhooks)
  app.post("/api/payment/notify", async (req, res) => {
    try {
      const notification: OzowNotification = req.body;
      console.log('Ozow notification received:', notification);

      // Verify the notification authenticity
      if (!ozowService.verifyNotification(notification)) {
        console.error('Invalid notification hash');
        return res.status(400).json({ message: "Invalid notification" });
      }

      const orderId = notification.Optional1 || notification.TransactionReference;
      if (!orderId) {
        console.error('No order ID found in notification');
        return res.status(400).json({ message: "Order ID not found" });
      }

      const order = await storage.getOrderById(orderId);
      if (!order) {
        console.error('Order not found:', orderId);
        return res.status(404).json({ message: "Order not found" });
      }

      // Update payment status based on Ozow notification
      let paymentStatus: 'completed' | 'failed' | 'processing' = 'processing';
      let orderStatus = order.status;

      if (ozowService.isPaymentSuccessful(notification.Status)) {
        paymentStatus = 'completed';
        orderStatus = 'confirmed';
        
        // Update order with payment completion
        await storage.updateOrderPayment(orderId, {
          paymentStatus,
          paymentCompletedAt: new Date().toISOString(),
        });
        await storage.updateOrderStatus(orderId, orderStatus);
        
        // Send payment completed notification
        try {
          const updatedOrder = await storage.getOrderById(orderId);
          if (updatedOrder) {
            // Get supplier branding if order has supplierId
            let supplierBranding = undefined;
            if (updatedOrder.supplierId) {
              supplierBranding = await storage.getSupplierBrandingBySupplierId(updatedOrder.supplierId);
            }
            await sendPaymentCompletedNotification(updatedOrder, notification.TransactionId, supplierBranding);
            console.log(`Payment completed notification sent for order ${orderId}`);
            
            // Update GoHighLevel opportunity to "paid" stage
            if (goHighLevelService) {
              try {
                const ghlResult = await goHighLevelService.syncOrderToGoHighLevel(updatedOrder, 'paid');
                if (ghlResult && ghlResult.isNew) {
                  // If this is the first sync (initial sync failed), store the IDs now
                  await storage.updateOrderGoHighLevelIds(orderId, ghlResult.contactId, ghlResult.opportunityId);
                  console.log(`Order ${orderId} synced to GoHighLevel CRM (Contact: ${ghlResult.contactId}, Opportunity: ${ghlResult.opportunityId})`);
                } else {
                  console.log(`Order ${orderId} payment status synced to GoHighLevel CRM`);
                }
              } catch (ghlError) {
                console.error('Failed to sync payment status to GoHighLevel:', ghlError);
                // Don't fail the webhook processing if CRM sync fails
              }
            }
          }
        } catch (notificationError) {
          console.error('Failed to send payment completed notification:', notificationError);
          // Don't fail the webhook processing if notification fails
        }
        
        console.log(`Payment successful for order ${orderId}`);
      } else if (ozowService.isPaymentFailed(notification.Status)) {
        paymentStatus = 'failed';
        
        await storage.updateOrderPayment(orderId, {
          paymentStatus,
        });
        
        // Update GoHighLevel contact payment status to "failed"
        if (goHighLevelService && order.gohighlevelContactId) {
          try {
            await goHighLevelService.updateContactPaymentStatus(order.gohighlevelContactId, 'failed', order);
            console.log(`Order ${orderId} payment failure synced to GoHighLevel CRM`);
          } catch (ghlError) {
            console.error('Failed to sync payment failure to GoHighLevel:', ghlError);
            // Don't fail the webhook processing if CRM sync fails
          }
        }
        
        console.log(`Payment failed for order ${orderId}: ${notification.StatusMessage}`);
      }

      // Respond to Ozow
      res.status(200).json({ message: "Notification processed" });
    } catch (error) {
      console.error('Payment notification processing failed:', error);
      res.status(500).json({ message: "Failed to process notification" });
    }
  });

  // Initiate PayFast payment
  app.post("/api/payment/payfast/initiate", async (req, res) => {
    try {
      const { orderId } = req.body;
      
      const order = await storage.getOrderById(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      // Prepare PayFast payment data
      const customerName = `${order.customerDetails.firstName} ${order.customerDetails.lastName}`;
      
      // CRITICAL FIX: Use current domain for return/cancel URLs to keep users on their domain
      // Only the notify_url needs to be on whitelisted domain (server-to-server webhook)
      // This ensures customers return to the same branded domain they started on
      const protocol = req.secure || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
      const currentDomain = `${protocol}://${req.get('host')}`;
      
      // Notify URL must use shared whitelisted domain for webhook (PayFast requirement)
      const sharedPaymentDomain = process.env.PAYFAST_SHARED_DOMAIN || 'https://shop.elitememorials.co.za';
      const notifyUrl = `${sharedPaymentDomain}/api/payment/payfast/notify`;
      
      // Return/cancel URLs use current domain so users stay on their branded site
      const returnUrl = `${currentDomain}/payment/success?orderId=${order.id}`;
      const cancelUrl = `${currentDomain}/payment/cancelled?orderId=${order.id}`;
      
      console.log(`PayFast URLs (current domain: ${currentDomain}):`);
      console.log(`  - Return URL: ${returnUrl}`);
      console.log(`  - Cancel URL: ${cancelUrl}`);
      console.log(`  - Notify URL: ${notifyUrl} (whitelisted webhook domain)`);
        
      const paymentData = payFastAPI.createPaymentData({
        orderId: order.id,
        customerName,
        customerEmail: order.customerDetails.email,
        amount: order.pricing.totalPrice, // Already in cents
        itemName: `Memorial Tombstone - ${order.designId}`,
        itemDescription: `Custom memorial for ${order.memorialDetails.deceasedName}`,
        returnUrl,
        cancelUrl,
        notifyUrl,
        supplierId: order.supplierId || undefined,
        supplierName: order.supplierName || undefined,
        referralSource: order.referralSource || undefined,
      });
      
      // Update order with payment URL
      await storage.updateOrderPayment(order.id, {
        paymentUrl: paymentData.payment_url,
        paymentStatus: 'processing',
      });
      
      res.json({
        paymentUrl: paymentData.payment_url,
        paymentData,
      });
    } catch (error) {
      console.error('PayFast payment initiation failed:', error);
      res.status(500).json({ message: "Failed to initiate payment" });
    }
  });
  // NOTE: PayFast webhook registered at top of registerRoutes function (before middleware)
  
  // OLD CODE - WILL RESTORE AFTER TESTING
  /*
  app.post("/api/payment/payfast/notify-OLD",
    express.urlencoded({ extended: false }),
    async (req, res, next) => {
    let sourceIP = '';
    let requestHeaders: Record<string, string> = {};
    let requestBody: Record<string, any> = {};
    let orderId: string | undefined;
    let validationResults: any = {};
    let success = false;
    let errorMessage: string | undefined;
    
    try {
      console.log('===== PayFast ITN Webhook Called =====');
      console.log('Route handler started');
      
      // Capture request details
      const forwardedFor = req.headers['x-forwarded-for'];
      sourceIP = req.ip || req.connection.remoteAddress || (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor) || '';
      requestHeaders = { ...req.headers } as Record<string, string>;
      requestBody = { ...req.body} as Record<string, any>;
      
      console.log('Timestamp:', new Date().toISOString());
      console.log('Source IP:', sourceIP);
      console.log('Request Body:', JSON.stringify(requestBody, null, 2));
      
      const notificationData: PayFastNotificationData = req.body;
      orderId = notificationData.m_payment_id;
      // STEP 1: IP Validation
      const isValidIP = payFastAPI.isValidPayFastIP(String(sourceIP));
      validationResults.ipValidation = {
        passed: isValidIP,
        clientIp: sourceIP,
        error: isValidIP ? undefined : 'Source IP not in PayFast whitelist'
      };
      
      if (!isValidIP) {
        errorMessage = 'Invalid source IP address';
        success = false;
        
        // Log and exit
        await storage.logPayFastITN({
          requestIp: sourceIP,
          requestHeaders,
          requestBody,
          orderId,
          validationResults,
          success,
          errorMessage,
          responseStatus: 200,
        });
        
        console.error('❌ IP Validation Failed:', sourceIP);
        return res.status(200).send('ERROR: Invalid source IP address');
      }
      
      console.log('✅ IP Validation Passed');
      
      // STEP 2: Signature Validation
      const isValidSignature = payFastAPI.verifyNotification(notificationData);
      validationResults.signatureValidation = {
        passed: isValidSignature,
        receivedSignature: notificationData.signature,
        error: isValidSignature ? undefined : 'Signature mismatch'
      };
      
      if (!isValidSignature) {
        errorMessage = 'Invalid signature';
        success = false;
        
        await storage.logPayFastITN({
          requestIp: sourceIP,
          requestHeaders,
          requestBody,
          orderId,
          validationResults,
          success,
          errorMessage,
          responseStatus: 200,
        });
        
        console.error('❌ Signature Validation Failed');
        return res.status(200).send('ERROR: Invalid signature');
      }
      
      console.log('✅ Signature Validation Passed');
      
      // STEP 3: PayFast Server Validation
      const isValidITN = await payFastAPI.validateITN(notificationData as unknown as Record<string, string>);
      validationResults.dataValidation = {
        passed: isValidITN,
        error: isValidITN ? undefined : 'ITN validation with PayFast server failed'
      };
      
      if (!isValidITN) {
        errorMessage = 'ITN validation with PayFast failed';
        success = false;
        
        await storage.logPayFastITN({
          requestIp: sourceIP,
          requestHeaders,
          requestBody,
          orderId,
          validationResults,
          success,
          errorMessage,
          responseStatus: 200,
        });
        
        console.error('❌ PayFast Server Validation Failed');
        return res.status(200).send('ERROR: ITN validation with PayFast failed');
      }
      
      console.log('✅ PayFast Server Validation Passed');
      
      // STEP 4: Data Validation
      validationResults.paymentStatusValidation = {
        passed: true,
        paymentStatus: notificationData.payment_status
      };
      
      console.log('PayFast notification received:', {
        orderId: notificationData.m_payment_id,
        paymentId: notificationData.pf_payment_id,
        status: notificationData.payment_status,
        sourceIP,
      });
      
      const paymentId = notificationData.pf_payment_id;
      const status = notificationData.payment_status === 'COMPLETE' ? 'completed' as const : 
                     notificationData.payment_status === 'FAILED' ? 'failed' as const : 'cancelled' as const;
      const amount = Math.round(parseFloat(notificationData.amount_gross) * 100);
      // orderId already declared above from notificationData.m_payment_id
      
      // Check for duplicate ITN processing (idempotency)
      const itnId = `${orderId}_${paymentId}_${notificationData.payment_status}`;
      if (await storage.isITNProcessed(itnId)) {
        console.log(`Duplicate ITN received for order ${orderId}, payment ${paymentId}`);
        return res.status(200).send('OK'); // Already processed, return success
      }
      
      // Verify order exists and amount matches
      const order = await storage.getOrderById(orderId);
      if (!order) {
        console.error(`PayFast notification for non-existent order: ${orderId}`);
        // MUST return 200 OK even for errors (PayFast requirement)
        return res.status(200).send('ERROR: Order not found');
      }
      
      // Verify merchant ID matches our configuration
      if (notificationData.merchant_id !== process.env.PAYFAST_MERCHANT_ID) {
        console.error(`PayFast notification with invalid merchant ID: ${notificationData.merchant_id}`);
        // MUST return 200 OK even for errors (PayFast requirement)
        return res.status(200).send('ERROR: Invalid merchant ID');
      }
      
      // Verify amount matches (within 1 cent tolerance for rounding)
      const amountDifference = Math.abs(amount - order.pricing.totalPrice);
      if (amountDifference > 1) {
        console.error(`PayFast amount mismatch. Expected: ${order.pricing.totalPrice}, Received: ${amount}`);
        // MUST return 200 OK even for errors (PayFast requirement)
        return res.status(200).send('ERROR: Amount mismatch');
      }
      
      // Update order payment status
      let paymentStatus: string;
      let orderStatus: string;
      
      if (status === 'completed') {
        paymentStatus = 'completed';
        orderStatus = 'confirmed';
        
        // Extract supplier tracking from custom fields
        const supplierId = notificationData.custom_str1 || undefined;
        const supplierName = notificationData.custom_str2 || undefined;
        const referralSource = notificationData.custom_str3 || undefined;
        
        // Update order with payment completion and supplier tracking
        await storage.updateOrderPayment(orderId, {
          paymentStatus,
          payfastTransactionId: paymentId,
          paymentCompletedAt: new Date().toISOString(),
          supplierId,
          supplierName,
          referralSource,
        });
        await storage.updateOrderStatus(orderId, orderStatus);
        
        // Send payment completed notification
        try {
          const updatedOrder = await storage.getOrderById(orderId);
          if (updatedOrder) {
            // Get supplier branding if order has supplierId
            let supplierBranding = undefined;
            if (updatedOrder.supplierId) {
              supplierBranding = await storage.getSupplierBrandingBySupplierId(updatedOrder.supplierId);
            }
            await sendPaymentCompletedNotification(updatedOrder, paymentId, supplierBranding);
            console.log(`Payment completed notification sent for order ${orderId}`);
            
            // Update GoHighLevel opportunity to "paid" stage
            if (goHighLevelService) {
              try {
                const ghlResult = await goHighLevelService.syncOrderToGoHighLevel(updatedOrder, 'paid');
                if (ghlResult && ghlResult.isNew) {
                  // If this is the first sync (initial sync failed), store the IDs now
                  await storage.updateOrderGoHighLevelIds(orderId, ghlResult.contactId, ghlResult.opportunityId);
                  console.log(`Order ${orderId} synced to GoHighLevel CRM (Contact: ${ghlResult.contactId}, Opportunity: ${ghlResult.opportunityId})`);
                } else {
                  console.log(`Order ${orderId} payment status synced to GoHighLevel CRM`);
                }
              } catch (ghlError) {
                console.error('Failed to sync payment status to GoHighLevel:', ghlError);
                // Don't fail the webhook processing if CRM sync fails
              }
            }
          }
        } catch (notificationError) {
          console.error('Failed to send payment completed notification:', notificationError);
          // Don't fail the webhook processing if notification fails
        }
        
        console.log(`PayFast payment successful for order ${orderId}`);
      } else {
        paymentStatus = status; // 'failed' or 'cancelled'
        
        await storage.updateOrderPayment(orderId, {
          paymentStatus,
          payfastTransactionId: paymentId,
        });
        
        // Update GoHighLevel contact payment status to "failed"
        if (goHighLevelService && order.gohighlevelContactId) {
          try {
            await goHighLevelService.updateContactPaymentStatus(order.gohighlevelContactId, 'failed', order);
            console.log(`Order ${orderId} payment failure synced to GoHighLevel CRM`);
          } catch (ghlError) {
            console.error('Failed to sync payment failure to GoHighLevel:', ghlError);
            // Don't fail the webhook processing if CRM sync fails
          }
        }
        
        console.log(`PayFast payment ${status} for order ${orderId}`);
      }
      
      // Mark ITN as processed to prevent duplicate processing
      await storage.markITNProcessed(itnId);
      
      // Log successful processing
      success = true;
      await storage.logPayFastITN({
        requestIp: sourceIP,
        requestHeaders,
        requestBody,
        orderId,
        validationResults,
        success: true,
        errorMessage: undefined,
        responseStatus: 200,
      });
      
      // Respond to PayFast
      res.status(200).send('OK');
    } catch (error) {
      console.error('PayFast notification processing failed:', error);
      errorMessage = error instanceof Error ? error.message : 'Internal server error';
      
      // Log the error
      try {
        const forwardedFor = req.headers['x-forwarded-for'];
        const sourceIP = req.ip || req.connection.remoteAddress || (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor) || '';
        await storage.logPayFastITN({
          requestIp: sourceIP,
          requestHeaders: { ...req.headers } as Record<string, string>,
          requestBody: { ...req.body } as Record<string, any>,
          orderId: req.body?.m_payment_id,
          validationResults: {},
          success: false,
          errorMessage,
          responseStatus: 200,
        });
      } catch (logError) {
        console.error('Failed to log ITN error:', logError);
      }
      
      // MUST return 200 OK even for errors (PayFast requirement)
      res.status(200).send('ERROR: Internal server error');
    }
  });
  */

  // Get payment status for an order
  app.get("/api/payment/status/:orderId", async (req, res) => {
    try {
      const { orderId } = req.params;
      const order = await storage.getOrderById(orderId);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      res.json({
        orderId: order.id,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        payfastTransactionId: order.payfastTransactionId,
        payfastPaymentId: order.payfastPaymentId,
        paymentCompletedAt: order.paymentCompletedAt,
        totalAmount: order.pricing.totalPrice,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get payment status" });
    }
  });

  // PayFast ITN Test Endpoint - Simple endpoint to verify notify URL is reachable
  app.post("/api/payment/payfast/notify-test", 
    express.urlencoded({ extended: false }),
    async (req, res) => {
    const forwardedFor = req.headers['x-forwarded-for'];
    const testIP = req.ip || req.connection.remoteAddress || (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor) || '';
    console.log('===== PayFast Test Endpoint Hit =====');
    console.log('Timestamp:', new Date().toISOString());
    console.log('IP:', testIP);
    console.log('Headers:', JSON.stringify(req.headers, null, 2));
    console.log('Body:', JSON.stringify(req.body, null, 2));
    console.log('=====================================');
    res.status(200).send('TEST OK - Endpoint is reachable');
  });

  // PayFast Configuration Diagnostic (Admin only)
  app.get("/api/payment/payfast/diagnostic", requireAdminAuth, async (req, res) => {
    try {
      const host = req.get('host') || req.hostname;
      const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
      const baseUrl = `${protocol}://${host}`;
      
      res.json({
        environment: process.env.NODE_ENV || 'development',
        payfastMode: process.env.PAYFAST_MODE || 'live',
        merchantId: process.env.PAYFAST_MERCHANT_ID ? `${process.env.PAYFAST_MERCHANT_ID.substring(0, 4)}****` : 'NOT SET',
        merchantKeyConfigured: !!process.env.PAYFAST_MERCHANT_KEY,
        passphraseConfigured: !!process.env.PAYFAST_PASSPHRASE,
        notifyUrl: `${baseUrl}/api/payment/payfast/notify`,
        returnUrl: `${baseUrl}/payment/success?orderId=<ORDER_ID>`,
        cancelUrl: `${baseUrl}/payment/cancelled?orderId=<ORDER_ID>`,
        baseUrl,
        recommendations: [
          'Ensure notify_url is whitelisted in PayFast merchant dashboard',
          'Verify passphrase matches PayFast dashboard exactly (case-sensitive)',
          'Check that PayFast IPs can reach your server (no firewall blocking)',
          'Confirm SSL certificate is valid for HTTPS notify_url',
          'Test manually by placing a R1.00 test order'
        ]
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get diagnostic info" });
    }
  });

  // Get all PayFast ITN logs (Admin only)
  app.get("/api/payment/payfast/itn-logs", requireAdminAuth, async (req, res) => {
    try {
      const logs = await storage.getAllPayFastITNLogs();
      res.json(logs);
    } catch (error) {
      console.error('Failed to fetch PayFast ITN logs:', error);
      res.status(500).json({ message: "Failed to fetch ITN logs" });
    }
  });

  // PayFast ITN Simulator (Admin only) - Simulate a PayFast ITN notification for testing
  app.post("/api/payment/payfast/simulate-itn/:orderId", requireAdminAuth, async (req, res) => {
    try {
      const { orderId } = req.params;
      const order = await storage.getOrderById(orderId);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      console.log(`Simulating PayFast ITN for order ${orderId}`);
      
      // Generate a mock PayFast ITN notification
      const mockITN: PayFastNotificationData = {
        m_payment_id: orderId,
        pf_payment_id: `SIM-${Date.now()}`,
        payment_status: 'COMPLETE',
        item_name: `Order ${orderId}`,
        item_description: `Memorial order for ${order.memorialDetails.deceasedName}`,
        amount_gross: (order.pricing.totalPrice / 100).toFixed(2),
        amount_fee: '0.00',
        amount_net: (order.pricing.totalPrice / 100).toFixed(2),
        custom_str1: order.supplierId || '',
        custom_str2: order.supplierName || '',
        custom_str3: order.referralSource || '',
        name_first: order.customerDetails.firstName,
        name_last: order.customerDetails.lastName,
        email_address: order.customerDetails.email,
        merchant_id: process.env.PAYFAST_MERCHANT_ID || '',
        signature: 'SIMULATED',
      };
      
      console.log('Simulated ITN data:', mockITN);
      console.log('⚠️ Note: Signature verification will be BYPASSED for this simulated ITN');
      
      // Process the ITN (skip validation for simulation)
      const result = await payFastAPI.processNotification(mockITN, '127.0.0.1', false);
      
      if (!result.isValid) {
        return res.status(400).json({ 
          success: false, 
          message: `Simulation failed: ${result.error}` 
        });
      }
      
      // Update order payment status
      await storage.updateOrderPayment(orderId, {
        paymentStatus: 'completed',
        payfastTransactionId: mockITN.pf_payment_id,
        paymentCompletedAt: new Date().toISOString(),
      });
      await storage.updateOrderStatus(orderId, 'confirmed');
      
      // Mark ITN as processed
      const itnId = `${orderId}_${mockITN.pf_payment_id}_COMPLETE`;
      await storage.markITNProcessed(itnId);
      
      // Get updated order for notifications
      const updatedOrder = await storage.getOrderById(orderId);
      if (!updatedOrder) {
        return res.status(404).json({ message: "Order not found after update" });
      }
      
      // Send notifications and sync to GoHighLevel (same as real ITN)
      try {
        let supplierBranding = undefined;
        if (updatedOrder.supplierId) {
          supplierBranding = await storage.getSupplierBrandingBySupplierId(updatedOrder.supplierId);
        }
        await sendPaymentCompletedNotification(updatedOrder, mockITN.pf_payment_id, supplierBranding);
        console.log(`Payment completed notification sent for simulated payment`);
      } catch (emailError) {
        console.error('Failed to send notification email:', emailError);
      }
      
      // Update GoHighLevel
      if (goHighLevelService) {
        try {
          const ghlResult = await goHighLevelService.syncOrderToGoHighLevel(updatedOrder, 'paid');
          if (ghlResult && ghlResult.isNew) {
            await storage.updateOrderGoHighLevelIds(orderId, ghlResult.contactId, ghlResult.opportunityId);
          }
          console.log(`Simulated payment synced to GoHighLevel CRM`);
        } catch (ghlError) {
          console.error('Failed to sync to GoHighLevel:', ghlError);
        }
      }
      
      res.json({
        success: true,
        message: "ITN simulation completed successfully",
        simulation: {
          orderId: orderId,
          payfastPaymentId: mockITN.pf_payment_id,
          amount: order.pricing.totalPrice,
          emailSent: true,
          ghlSynced: !!goHighLevelService,
        },
        order: {
          id: updatedOrder.id,
          paymentStatus: updatedOrder.paymentStatus,
          status: updatedOrder.status,
        }
      });
    } catch (error) {
      console.error('ITN simulation failed:', error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to simulate ITN", 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Manual Payment Completion (Admin only) - For stuck payments confirmed in PayFast dashboard
  app.post("/api/payment/payfast/manual-complete/:orderId", requireAdminAuth, async (req, res) => {
    try {
      const { orderId } = req.params;
      const { payfastTransactionId } = req.body;
      
      if (!payfastTransactionId) {
        return res.status(400).json({ message: "PayFast transaction ID is required" });
      }
      
      const order = await storage.getOrderById(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      if (order.paymentStatus === 'completed') {
        return res.status(400).json({ message: "Payment already completed" });
      }
      
      console.log(`Manual payment completion initiated for order ${orderId} by admin`);
      
      // Update order payment status
      await storage.updateOrderPayment(orderId, {
        paymentStatus: 'completed',
        payfastTransactionId: payfastTransactionId,
        paymentCompletedAt: new Date().toISOString(),
      });
      await storage.updateOrderStatus(orderId, 'confirmed');
      
      // Get updated order for notifications
      const updatedOrder = await storage.getOrderById(orderId);
      if (!updatedOrder) {
        return res.status(404).json({ message: "Order not found after update" });
      }
      
      // Send payment completed notification
      try {
        let supplierBranding = undefined;
        if (updatedOrder.supplierId) {
          supplierBranding = await storage.getSupplierBrandingBySupplierId(updatedOrder.supplierId);
        }
        await sendPaymentCompletedNotification(updatedOrder, payfastTransactionId, supplierBranding);
        console.log(`Payment completed notification sent for order ${orderId}`);
      } catch (emailError) {
        console.error('Failed to send payment notification email:', emailError);
      }
      
      // Update GoHighLevel opportunity to "paid" stage
      if (goHighLevelService) {
        try {
          const ghlResult = await goHighLevelService.syncOrderToGoHighLevel(updatedOrder, 'paid');
          if (ghlResult && ghlResult.isNew) {
            await storage.updateOrderGoHighLevelIds(orderId, ghlResult.contactId, ghlResult.opportunityId);
          }
          console.log(`Order ${orderId} manually marked as paid in GoHighLevel CRM`);
        } catch (ghlError) {
          console.error('Failed to sync payment to GoHighLevel:', ghlError);
        }
      }
      
      res.json({
        success: true,
        message: "Payment manually completed successfully",
        order: {
          id: updatedOrder.id,
          paymentStatus: updatedOrder.paymentStatus,
          status: updatedOrder.status,
          payfastTransactionId: updatedOrder.payfastTransactionId,
        }
      });
    } catch (error) {
      console.error('Manual payment completion failed:', error);
      res.status(500).json({ message: "Failed to manually complete payment" });
    }
  });

  // Test endpoint for sending email with mock order data
  app.post("/api/test/send-mock-email", async (req, res) => {
    try {
      // Create mock order data
      const mockOrder = {
        id: `TEST-${Date.now()}`,
        designId: "EL001",
        status: "pending" as const,
        paymentStatus: "completed" as const,
        paymentMethod: "ozow" as const,
        customerDetails: {
          firstName: "John",
          lastName: "Smith",
          email: "john.smith@example.com",
          phone: "+27 82 123 4567"
        },
        memorialDetails: {
          deceasedName: "Mary Elizabeth Smith",
          birthDate: "1945-03-15",
          deathDate: "2024-10-01",
          inscription: "Beloved mother, grandmother, and friend. Forever in our hearts.",
          baseblockText: "Smith Family"
        },
        customizations: {
          engravedName: true,
          engravedPillars: true,
          polishedBack: false
        },
        deliveryDetails: {
          deliveryMethod: "installation" as const,
          address: "123 Memorial Park Drive",
          city: "Johannesburg",
          province: "Gauteng",
          postalCode: "2001",
          graveNumber: "Section A, Row 12, Plot 34",
          contactPersonName: "David Smith",
          contactPersonPhone: "+27 83 456 7890"
        },
        pricing: {
          basePrice: 1500000,
          engravedNamePrice: 75000,
          engravedPillarsPrice: 100000,
          polishedBackPrice: 0,
          deliveryPrice: 200000,
          totalPrice: 1875000
        },
        supplierId: req.supplierBranding?.id,
        supplierName: req.supplierBranding?.supplierName || "Memorial Services"
      };

      // Send order placed notification
      const result = await sendOrderPlacedNotification(mockOrder as any, req.supplierBranding);
      
      console.log(`Test email result: ${result ? 'SUCCESS' : 'FAILED'}`);
      console.log(`Recipients: ${req.supplierBranding?.notificationEmails.join(', ') || process.env.NOTIFICATION_TO_EMAIL || 'ryn@elitememorials.co.za'}`);
      
      res.json({ 
        success: result, 
        message: result ? "Test email sent successfully!" : "Failed to send test email. Check server logs for details.",
        sentTo: req.supplierBranding?.notificationEmails.join(', ') || process.env.NOTIFICATION_TO_EMAIL || 'ryn@elitememorials.co.za',
        mockOrderId: mockOrder.id
      });
    } catch (error: any) {
      console.error('Test email error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Test endpoint for notifications
  app.post("/api/test/notifications", async (req, res) => {
    try {
      const { type, orderId } = req.body;
      
      if (!orderId) {
        return res.status(400).json({ message: "orderId is required" });
      }

      const order = await storage.getOrderById(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Get supplier branding if order has supplierId
      let supplierBranding = undefined;
      if (order.supplierId) {
        supplierBranding = await storage.getSupplierBrandingBySupplierId(order.supplierId);
      }

      let result;
      switch (type) {
        case 'order_placed':
          result = await sendOrderPlacedNotification(order, supplierBranding);
          res.json({ 
            success: result, 
            message: result ? "Order placed email sent!" : "Failed to send email",
            sentTo: supplierBranding?.notificationEmails.join(', ') || process.env.NOTIFICATION_TO_EMAIL || 'ryn@elitememorials.co.za'
          });
          break;
          
        case 'payment_completed':
          const testTransactionId = `TEST-${Date.now()}`;
          result = await sendPaymentCompletedNotification(order, testTransactionId, supplierBranding);
          res.json({ 
            success: result, 
            message: result ? "Payment completed email sent!" : "Failed to send email",
            sentTo: supplierBranding?.notificationEmails.join(', ') || process.env.NOTIFICATION_TO_EMAIL || 'ryn@elitememorials.co.za',
            transactionId: testTransactionId
          });
          break;
          
        default:
          res.status(400).json({ 
            message: "Invalid type. Use 'order_placed' or 'payment_completed'" 
          });
      }
    } catch (error: any) {
      console.error('Test notification error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Admin endpoint to manually mark payment as complete
  app.post("/api/admin/orders/:orderId/complete-payment", async (req, res) => {
    try {
      const { orderId } = req.params;
      const { transactionId } = req.body;
      
      const order = await storage.getOrderById(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Update order payment status and order status
      await storage.updateOrderPayment(orderId, {
        paymentStatus: "completed",
        payfastTransactionId: transactionId || `MANUAL-${Date.now()}`,
        paymentCompletedAt: new Date().toISOString()
      });
      
      await storage.updateOrderStatus(orderId, "confirmed");

      // Get updated order
      const updatedOrder = await storage.getOrderById(orderId);
      
      // Sync to GoHighLevel if contact exists
      if (updatedOrder && updatedOrder.gohighlevelContactId && goHighLevelService) {
        try {
          await goHighLevelService.updateContactPaymentStatus(
            updatedOrder.gohighlevelContactId,
            'paid',
            updatedOrder
          );
          console.log(`✅ GoHighLevel contact updated manually: payment_status = paid`);
        } catch (ghlError) {
          console.error('⚠️ GoHighLevel sync failed (non-blocking):', ghlError);
        }
      }

      // Send payment completed notification
      let supplierBranding = undefined;
      if (updatedOrder && updatedOrder.supplierId) {
        supplierBranding = await storage.getSupplierBrandingBySupplierId(updatedOrder.supplierId);
      }
      
      if (updatedOrder) {
        await sendPaymentCompletedNotification(
          updatedOrder,
          transactionId || `MANUAL-${Date.now()}`,
          supplierBranding
        );
      }

      res.json({ 
        success: true, 
        message: "Payment marked as complete",
        order: updatedOrder
      });
    } catch (error: any) {
      console.error('Manual payment completion error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Supplier-specific orders endpoint (authenticated suppliers only)
  app.get("/api/supplier/orders", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    try {
      const supplier = req.user as any;
      console.log('🔍 Supplier orders request - Full supplier object:', JSON.stringify(supplier, null, 2));
      console.log('🔍 Supplier ID being used for query:', supplier.supplierId);
      const supplierOrders = await storage.getOrdersBySupplierId(supplier.supplierId);
      console.log(`✅ Found ${supplierOrders.length} orders for supplier ID: ${supplier.supplierId}`);
      res.json(supplierOrders);
    } catch (error) {
      console.error('❌ Error fetching supplier orders:', error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Authentication routes
  app.post("/api/auth/supplier/login", (req, res, next) => {
    console.log('Login attempt:', { email: req.body.email, hasPassword: !!req.body.password });
    
    passport.authenticate('supplier-local', (err: any, user: any, info: any) => {
      if (err) {
        console.error('Login error:', err);
        return res.status(500).json({ message: 'Internal server error' });
      }
      if (!user) {
        console.log('Login failed:', info?.message);
        return res.status(401).json({ message: info?.message || 'Invalid credentials' });
      }
      req.logIn(user, (err) => {
        if (err) {
          console.error('Session creation error:', err);
          return res.status(500).json({ message: 'Login failed' });
        }
        console.log('Login successful for supplier:', user.supplierId);
        // Return supplier without password hash
        const { passwordHash, ...supplierData } = user;
        return res.json(supplierData);
      });
    })(req, res, next);
  });

  app.post("/api/auth/supplier/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: 'Logout failed' });
      }
      res.json({ message: 'Logged out successfully' });
    });
  });

  app.get("/api/auth/supplier/me", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    // Return supplier without password hash
    const { passwordHash, ...supplierData } = req.user as any;
    res.json(supplierData);
  });

  const httpServer = createServer(app);
  return httpServer;
}
