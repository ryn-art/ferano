import { db } from './db';
import { orders } from '../shared/schema';
import { isNull } from 'drizzle-orm';
import { createGoHighLevelService } from './gohighlevel-service';
import { storage } from './storage';

/**
 * Manual script to sync orders that failed GoHighLevel sync
 * This fixes orders created before the date format fix was deployed
 */
async function syncFailedOrders() {
  console.log('🔄 Starting manual GoHighLevel sync for failed orders...\n');

  try {
    const goHighLevelService = createGoHighLevelService();
    
    if (!goHighLevelService) {
      console.log('⚠️  GoHighLevel service not configured. Check API key and location ID.');
      return;
    }

    // Find all orders with NULL gohighlevel_contact_id
    const failedOrders = await db
      .select()
      .from(orders)
      .where(isNull(orders.gohighlevelContactId));

    if (failedOrders.length === 0) {
      console.log('✅ No failed orders found. All orders are synced!');
      return;
    }

    console.log(`Found ${failedOrders.length} orders to sync:\n`);
    
    for (const order of failedOrders) {
      console.log(`📋 Processing Order: ${order.id}`);
      console.log(`   Customer: ${order.customerDetails.firstName} ${order.customerDetails.lastName}`);
      console.log(`   Email: ${order.customerDetails.email}`);
      
      try {
        // Sync to GoHighLevel with 'pending' status (this will use the fixed date conversion)
        const result = await goHighLevelService.syncOrderToGoHighLevel(order, 'pending');
        
        if (result && result.isNew) {
          // Update the database with the GoHighLevel IDs
          await storage.updateOrderGoHighLevelIds(
            order.id, 
            result.contactId, 
            result.opportunityId
          );
          
          console.log(`   ✅ Successfully synced to GoHighLevel`);
          console.log(`   Contact ID: ${result.contactId}`);
          if (result.opportunityId) {
            console.log(`   Opportunity ID: ${result.opportunityId}`);
          }
        } else {
          console.log(`   ⚠️  Sync returned unexpected result`);
        }
      } catch (error) {
        console.error(`   ❌ Error syncing order ${order.id}:`, error);
      }
      
      console.log(''); // Empty line for readability
    }

    console.log('\n✨ Manual sync completed!');
  } catch (error) {
    console.error('❌ Fatal error during manual sync:', error);
    process.exit(1);
  }
}

// Run the sync
syncFailedOrders()
  .then(() => {
    console.log('\n🎉 Script finished successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Script failed:', error);
    process.exit(1);
  });
