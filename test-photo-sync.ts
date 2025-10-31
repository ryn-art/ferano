import { createGoHighLevelService } from './server/gohighlevel-service';
import { storage } from './server/storage';

async function testPhotoSync() {
  console.log('🧪 Testing photo sync for most recent order...\n');
  
  const ghlService = createGoHighLevelService();
  
  if (!ghlService) {
    console.error('❌ GoHighLevel service not configured');
    return;
  }
  
  // Get most recent order by ID
  const orderId = 'EL-251031-00001'; // Most recent order from database
  const order = await storage.getOrderById(orderId);
  
  if (!order) {
    console.error(`❌ Order ${orderId} not found`);
    return;
  }
  console.log(`📦 Found order: ${order.id}`);
  console.log(`👤 Customer: ${order.customerDetails.firstName} ${order.customerDetails.lastName}`);
  console.log(`🪦 Deceased: ${order.memorialDetails.deceasedName}`);
  console.log(`📸 Has photo: ${order.memorialDetails.uploadedImage ? 'YES' : 'NO'}`);
  console.log(`🔗 GHL Contact ID: ${order.gohighlevelContactId || 'None'}\n`);
  
  // Re-sync to GoHighLevel
  console.log('🔄 Re-syncing to GoHighLevel...\n');
  const result = await ghlService.syncOrderToGoHighLevel(order, 'pending');
  
  if (result) {
    console.log('\n✅ Sync completed!');
    console.log(`Contact ID: ${result.contactId}`);
    console.log(`Is New: ${result.isNew}`);
  } else {
    console.log('\n❌ Sync failed');
  }
}

testPhotoSync().catch(console.error);
