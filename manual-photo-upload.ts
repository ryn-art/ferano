import { Storage } from '@google-cloud/storage';
import { randomUUID } from 'crypto';

async function manualPhotoUpload() {
  try {
    // Get environment variables directly
    const apiKey = process.env.GOHIGHLEVEL_API_KEY;
    const memorialPhotoFieldId = process.env.GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID;
    const publicPaths = process.env.PUBLIC_OBJECT_SEARCH_PATHS;

    console.log('📋 Configuration Check:');
    console.log(`API Key present: ${!!apiKey}`);
    console.log(`Memorial Photo Field ID: ${memorialPhotoFieldId}`);
    console.log(`Public Paths: ${publicPaths}`);

    if (!apiKey || !memorialPhotoFieldId || !publicPaths) {
      console.log('❌ Missing required environment variables');
      process.exit(1);
    }

    // Order details from the database query
    const contactId = 't5jodFij8xtvfvBr7aPb';
    const orderId = 'EL-251104-00001';
    
    console.log(`\n📸 Processing order: ${orderId}`);
    console.log(`Contact ID: ${contactId}`);

    // We need to get the photo from the database
    const { db } = await import('./server/db');
    const { orders } = await import('./shared/schema');
    const { eq } = await import('drizzle-orm');

    const order = await db.query.orders.findFirst({
      where: eq(orders.id, orderId)
    });

    if (!order || !order.memorialDetails.uploadedImage) {
      console.log('❌ Order or photo not found');
      process.exit(1);
    }

    console.log('✅ Order and photo found');
    
    // Extract base64 data from data URL
    const matches = order.memorialDetails.uploadedImage.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      console.log('❌ Invalid base64 data URL format');
      process.exit(1);
    }

    const mimeType = matches[1];
    const base64Data = matches[2];
    const imageBuffer = Buffer.from(base64Data, 'base64');
    const ext = mimeType.split('/')[1] || 'jpg';
    const filename = `memorial-photo.${ext}`;

    console.log(`📸 Photo size: ${(imageBuffer.length / 1024).toFixed(2)} KB`);

    // Parse bucket name from public path
    const publicPath = publicPaths.split(',')[0].trim();
    const pathParts = publicPath.split('/').filter(p => p);
    const bucketName = pathParts[0];
    const uniqueId = randomUUID();
    const objectName = `public/memorial-photos/${uniqueId}-${filename}`;

    console.log(`📸 Uploading to: ${bucketName}/${objectName}`);

    // Initialize storage client
    const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";
    const storage = new Storage({
      credentials: {
        audience: "replit",
        subject_token_type: "access_token",
        token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
        type: "external_account",
        credential_source: {
          url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
          format: {
            type: "json",
            subject_token_field_name: "access_token",
          },
        },
        universe_domain: "googleapis.com",
      },
      projectId: "",
    });

    const bucket = storage.bucket(bucketName);
    const file = bucket.file(objectName);

    // Upload the file
    await file.save(imageBuffer, {
      metadata: {
        contentType: mimeType,
      },
    });

    console.log('✅ Photo uploaded to object storage');

    // Generate signed URL (7 days)
    const ttlSec = 7 * 24 * 60 * 60;
    const request = {
      bucket_name: bucketName,
      object_name: objectName,
      method: 'GET',
      expires_at: new Date(Date.now() + ttlSec * 1000).toISOString(),
    };

    const signResponse = await fetch(
      `${REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      }
    );

    if (!signResponse.ok) {
      console.log('❌ Failed to generate signed URL');
      process.exit(1);
    }

    const { signed_url: signedUrl } = await signResponse.json();
    console.log('✅ Signed URL generated (valid for 7 days)');
    console.log(`\n📎 URL: ${signedUrl}\n`);

    // Update GoHighLevel contact
    console.log('📤 Updating GoHighLevel contact...');
    const updateResponse = await fetch(
      `https://rest.gohighlevel.com/v1/contacts/${contactId}`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customField: {
            [memorialPhotoFieldId]: signedUrl
          }
        }),
      }
    );

    if (updateResponse.ok) {
      console.log('✅ SUCCESS! Photo URL saved to GoHighLevel');
      console.log(`\n🎉 Check the contact in GoHighLevel:`);
      console.log(`   Contact ID: ${contactId}`);
      console.log(`   Field: ${memorialPhotoFieldId}`);
      console.log(`   The memorial_photo field should now contain the photo URL`);
    } else {
      const errorText = await updateResponse.text();
      console.log('❌ Failed to update GoHighLevel contact');
      console.log(`Status: ${updateResponse.status}`);
      console.log(`Error: ${errorText}`);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  }

  process.exit(0);
}

manualPhotoUpload();
