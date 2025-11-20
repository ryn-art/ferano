import { IStorage } from "./storage";
import { sendReminderEmailNotification } from "./notification-service";

let reminderCheckInterval: NodeJS.Timeout | null = null;
let storage: IStorage;

export async function checkAndSendReminders(storageInstance: IStorage): Promise<{
  checked: number;
  sent: number;
  failed: number;
}> {
  console.log("🔔 Running reminder check for incomplete order groups...");
  
  try {
    const incompleteOrderGroups = await storageInstance.getIncompleteOrderGroups();
    console.log(`Found ${incompleteOrderGroups.length} order groups needing reminders`);
    
    let sent = 0;
    let failed = 0;
    
    for (const orderGroup of incompleteOrderGroups) {
      try {
        const allOrders = await storageInstance.getOrdersByGroupId(orderGroup.id);
        const pendingOrders = allOrders.filter(o => o.detailsStatus === "details_pending");
        
        if (pendingOrders.length === 0) {
          console.log(`Order group ${orderGroup.id} has no pending orders, skipping reminder`);
          continue;
        }
        
        let supplierBranding = undefined;
        if (orderGroup.supplierId) {
          supplierBranding = await storageInstance.getSupplierBrandingBySupplierId(orderGroup.supplierId);
        }
        
        const emailSent = await sendReminderEmailNotification(
          orderGroup,
          pendingOrders.map(o => ({ id: o.id, designId: o.designId })),
          supplierBranding
        );
        
        if (emailSent) {
          await storageInstance.updateOrderGroupReminderSent(orderGroup.id);
          console.log(`✅ Reminder sent for order group ${orderGroup.id} (${pendingOrders.length} pending memorials)`);
          sent++;
        } else {
          console.error(`⚠️ Failed to send reminder for order group ${orderGroup.id}`);
          failed++;
        }
      } catch (error) {
        console.error(`Error processing order group ${orderGroup.id}:`, error);
        failed++;
      }
    }
    
    console.log(`Reminder check complete: ${sent} sent, ${failed} failed out of ${incompleteOrderGroups.length} checked`);
    
    return {
      checked: incompleteOrderGroups.length,
      sent,
      failed
    };
  } catch (error) {
    console.error("Error in reminder check:", error);
    throw error;
  }
}

export function startReminderService(storageInstance: IStorage): void {
  storage = storageInstance;
  
  if (reminderCheckInterval) {
    console.log("Reminder service is already running");
    return;
  }
  
  console.log("🔔 Starting reminder service (checks every hour)");
  
  reminderCheckInterval = setInterval(async () => {
    try {
      await checkAndSendReminders(storage);
    } catch (error) {
      if (error instanceof Error && error.message.includes("not implemented in MemStorage")) {
        console.log("⏭️ Reminder service skipped (MemStorage does not support order groups)");
      } else {
        console.error("Reminder service error:", error);
      }
    }
  }, 60 * 60 * 1000);
  
  console.log("✅ Reminder service started");
}

export function stopReminderService(): void {
  if (reminderCheckInterval) {
    clearInterval(reminderCheckInterval);
    reminderCheckInterval = null;
    console.log("⏹️ Reminder service stopped");
  }
}
