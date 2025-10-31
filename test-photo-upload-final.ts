// Test photo upload to GoHighLevel with the configured field ID
// This test verifies the complete photo upload flow

import { GoHighLevelService } from './server/gohighlevel-service';

const GOHIGHLEVEL_API_KEY = process.env.GOHIGHLEVEL_API_KEY!;
const GOHIGHLEVEL_LOCATION_ID = process.env.GOHIGHLEVEL_LOCATION_ID!;
const MEMORIAL_PHOTO_FIELD_ID = process.env.GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID!;

// Small test image (1x1 red pixel PNG, 70 bytes)
const testImageBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

async function testPhotoUpload() {
  console.log('🧪 Testing GoHighLevel Photo Upload\n');
  console.log('Environment check:');
  console.log(`✓ GOHIGHLEVEL_API_KEY: ${GOHIGHLEVEL_API_KEY ? 'Set' : '❌ Missing'}`);
  console.log(`✓ GOHIGHLEVEL_LOCATION_ID: ${GOHIGHLEVEL_LOCATION_ID || '❌ Missing'}`);
  console.log(`✓ GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID: ${MEMORIAL_PHOTO_FIELD_ID || '❌ Missing'}\n`);
  
  if (!GOHIGHLEVEL_API_KEY || !GOHIGHLEVEL_LOCATION_ID || !MEMORIAL_PHOTO_FIELD_ID) {
    console.error('❌ Missing required environment variables');
    return;
  }
  
  try {
    const service = new GoHighLevelService({
      apiKey: GOHIGHLEVEL_API_KEY,
      locationId: GOHIGHLEVEL_LOCATION_ID
    });
    
    console.log('Step 1: Get memorial photo field ID from environment');
    const fieldId = service.getMemorialPhotoFieldId();
    console.log(`Field ID: ${fieldId}\n`);
    
    if (!fieldId) {
      console.error('❌ Failed to get field ID');
      return;
    }
    
    console.log('Step 2: Create test contact');
    const contactId = await service.createContact({
      firstName: 'Photo',
      lastName: 'Test',
      email: `photo-test-${Date.now()}@test.com`,
      phone: '+27123456789',
      locationId: GOHIGHLEVEL_LOCATION_ID,
      tags: ['test', 'photo-upload'],
      source: 'api-test'
    });
    console.log(`✅ Contact created: ${contactId}\n`);
    
    console.log('Step 3: Upload memorial photo');
    const uploadSuccess = await service.uploadMemorialPhoto(
      contactId,
      testImageBase64,
      fieldId
    );
    
    if (uploadSuccess) {
      console.log('\n🎉 SUCCESS! Photo uploaded to GoHighLevel');
      console.log(`Contact ID: ${contactId}`);
      console.log('Check GoHighLevel to verify the photo appears in the Memorial Photo field');
    } else {
      console.log('\n❌ Photo upload failed - check error messages above');
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error);
    if (error instanceof Error) {
      console.error(`Message: ${error.message}`);
      console.error(`Stack: ${error.stack}`);
    }
  }
}

testPhotoUpload();
