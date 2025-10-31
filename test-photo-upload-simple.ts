// Simple test: Upload a test image to GoHighLevel contact
// We'll try uploading without knowing the exact field ID first

const GOHIGHLEVEL_API_KEY = process.env.GOHIGHLEVEL_API_KEY!;
const GOHIGHLEVEL_LOCATION_ID = process.env.GOHIGHLEVEL_LOCATION_ID!;
const BASE_URL = 'https://rest.gohighlevel.com/v1';

// Contact from most recent order
const CONTACT_ID = 'P3aMr9twrHXeS9m5YQzc';

// Create a simple test image (1x1 red pixel PNG)
const testImageBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

async function testUpload() {
  console.log('🧪 Testing photo upload to GoHighLevel\n');
  console.log(`Contact ID: ${CONTACT_ID}`);
  console.log(`Location ID: ${GOHIGHLEVEL_LOCATION_ID}\n`);
  
  try {
    // Extract base64 data
    const matches = testImageBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches) {
      throw new Error('Invalid base64 format');
    }
    
    const mimeType = matches[1];
    const base64Data = matches[2];
    
    // Convert to buffer
    const imageBuffer = Buffer.from(base64Data, 'base64');
    console.log(`📸 Image size: ${imageBuffer.length} bytes`);
    console.log(`📸 MIME type: ${mimeType}\n`);
    
    // Import form-data
    const FormData = (await import('form-data')).default;
    const formData = new FormData();
    
    // Generate UUID for the file
    const { randomUUID } = await import('crypto');
    const fileId = randomUUID();
    
    // Try uploading with just 'file' as the field name (simplest approach)
    console.log('📤 Attempt 1: Upload with field name "file"...');
    formData.append('file', imageBuffer, {
      filename: 'test-memorial.png',
      contentType: mimeType
    });
    
    const uploadUrl = `${BASE_URL}/forms/upload-custom-files?contactId=${CONTACT_ID}&locationId=${GOHIGHLEVEL_LOCATION_ID}`;
    console.log(`URL: ${uploadUrl}\n`);
    
    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GOHIGHLEVEL_API_KEY}`,
        ...formData.getHeaders()
      },
      body: formData as any
    });
    
    console.log(`Response status: ${response.status}`);
    const responseText = await response.text();
    console.log(`Response: ${responseText}\n`);
    
    if (response.ok) {
      console.log('✅ Upload successful!');
    } else {
      console.log('❌ Upload failed');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

testUpload();
