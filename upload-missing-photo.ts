import { db } from './server/db';
import { orders } from './shared/schema';
import { eq } from 'drizzle-orm';
import { createGoHighLevelService } from './server/gohighlevel-service';

async function uploadMissingPhoto() {
  try {
    const orderId = 'EL-251104-00001';
    
    // Get the order from database
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, orderId)
    });

    if (!order) {
      console.log('❌ Order not found');
      return;
    }

    console.log('\n📋 Order Details:');
    console.log(`Order ID: ${order.id}`);
    console.log(`Deceased Name: ${order.memorialDetails.deceasedName}`);
    console.log(`GoHighLevel Contact ID: ${order.gohighlevelContactId}`);
    console.log(`Has uploaded image: ${!!order.memorialDetails.uploadedImage}`);

    if (!order.memorialDetails.uploadedImage) {
      console.log('❌ No photo to upload');
      return;
    }

    if (!order.gohighlevelContactId) {
      console.log('❌ No GoHighLevel contact ID');
      return;
    }

    // Initialize GoHighLevel service
    const ghlService = createGoHighLevelService();
    if (!ghlService) {
      console.log('❌ GoHighLevel service not configured');
      return;
    }

    // Get the custom field ID
    const customFieldId = ghlService.getMemorialPhotoFieldId();
    if (!customFieldId) {
      console.log('❌ Memorial photo field ID not configured');
      return;
    }

    console.log(`\n📸 Uploading photo to GoHighLevel...`);
    console.log(`Custom Field ID: ${customFieldId}`);
    
    // Upload the photo
    const success = await ghlService.uploadMemorialPhoto(
      order.gohighlevelContactId,
      order.memorialDetails.uploadedImage,
      customFieldId
    );

    if (success) {
      console.log('\n✅ Photo uploaded successfully!');
      console.log('Check GoHighLevel contact to verify the memorial_photo field has a URL');
    } else {
      console.log('\n❌ Photo upload failed - check logs above for details');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  }

  process.exit(0);
}

uploadMissingPhoto();
