import { db } from "./db";
import { orders } from "@shared/schema";
import { desc, sql, and, gte, lt } from "drizzle-orm";

/**
 * Generates a custom order ID in the format: EL-YYMMDD-NNNNN
 * Example: EL-251017-00001
 * 
 * - EL: Elite prefix
 * - YYMMDD: Today's date (year-month-day)
 * - NNNNN: Sequential order number for today (padded to 5 digits)
 */
export async function generateOrderId(): Promise<string> {
  const now = new Date();
  
  // Format date as YYMMDD
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const dateStr = `${year}${month}${day}`;
  
  // Create prefix for today's orders
  const prefix = `EL-${dateStr}-`;
  
  // Get the latest order ID for today
  const latestOrder = await db
    .select({ id: orders.id })
    .from(orders)
    .where(sql`${orders.id} LIKE ${prefix + '%'}`)
    .orderBy(desc(orders.id))
    .limit(1);
  
  // Extract sequence number and increment
  let sequence = 1;
  if (latestOrder.length > 0) {
    const lastId = latestOrder[0].id;
    const lastSequence = parseInt(lastId.split('-')[2], 10);
    sequence = lastSequence + 1;
  }
  
  // Format sequence number with leading zeros (5 digits)
  const sequenceStr = sequence.toString().padStart(5, '0');
  
  return `${prefix}${sequenceStr}`;
}
