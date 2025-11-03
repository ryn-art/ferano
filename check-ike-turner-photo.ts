import { db } from './server/db';
import { orders } from './shared/schema';
import { eq } from 'drizzle-orm';

async function checkIkeTurnerPhoto() {
  try {
    // Get the order from database
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, 'EL-251103-00001')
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

    if (order.memorialDetails.uploadedImage) {
      const imageDataLength = order.memorialDetails.uploadedImage.length;
      console.log(`Image data length: ${imageDataLength} characters`);
      console.log(`Image preview: ${order.memorialDetails.uploadedImage.substring(0, 100)}...`);
    }

    // Check GoHighLevel for the contact
    if (order.gohighlevelContactId) {
      console.log('\n📞 Checking GoHighLevel contact...');
      const apiKey = process.env.GOHIGHLEVEL_API_KEY;
      const contactId = order.gohighlevelContactId;

      const response = await fetch(
        `https://rest.gohighlevel.com/v1/contacts/${contactId}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('\n✅ Contact found in GoHighLevel:');
        console.log(`Name: ${data.contact.firstName} ${data.contact.lastName}`);
        console.log(`Email: ${data.contact.email}`);
        console.log(`Custom Fields:`, JSON.stringify(data.contact.customField, null, 2));
        
        const memorialPhotoFieldId = process.env.GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID;
        console.log(`\n📸 Memorial Photo Field ID: ${memorialPhotoFieldId}`);
        console.log(`Memorial Photo Value: ${data.contact.customField?.[memorialPhotoFieldId] || 'NOT SET'}`);
      } else {
        console.log(`❌ Failed to get contact from GoHighLevel: ${response.status}`);
        const errorText = await response.text();
        console.log(`Error: ${errorText}`);
      }
    }

  } catch (error) {
    console.error('❌ Error:', error);
  }

  process.exit(0);
}

checkIkeTurnerPhoto();
