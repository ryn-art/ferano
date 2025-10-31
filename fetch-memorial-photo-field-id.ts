// Fetch memorial_photo custom field ID from GoHighLevel v2 API
// This uses the LeadConnector v2 endpoint which has proper custom fields support

const GOHIGHLEVEL_API_KEY = process.env.GOHIGHLEVEL_API_KEY!;
const GOHIGHLEVEL_LOCATION_ID = process.env.GOHIGHLEVEL_LOCATION_ID!;

// v2 API base URL
const V2_BASE_URL = 'https://services.leadconnectorhq.com';

async function fetchMemorialPhotoFieldId() {
  console.log('🔍 Fetching custom fields from GoHighLevel v2 API...\n');
  console.log(`Location ID: ${GOHIGHLEVEL_LOCATION_ID}\n`);
  
  try {
    const url = `${V2_BASE_URL}/v2/locations/${GOHIGHLEVEL_LOCATION_ID}/customFields`;
    
    console.log(`📡 GET ${url}\n`);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${GOHIGHLEVEL_API_KEY}`,
        'Version': '2021-07-28',
        'Accept': 'application/json'
      }
    });
    
    console.log(`Status: ${response.status}\n`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Failed to fetch custom fields: ${response.status}`);
      console.error(`Response: ${errorText}`);
      return;
    }
    
    const data = await response.json();
    
    console.log(`✅ Retrieved ${data.customFields?.length || 0} custom fields\n`);
    
    if (!data.customFields || data.customFields.length === 0) {
      console.log('⚠️  No custom fields found');
      return;
    }
    
    // Find the memorial_photo field
    const memorialPhotoField = data.customFields.find((field: any) => 
      field.fieldKey === 'memorial_photo' || 
      field.name?.toLowerCase().includes('memorial') && field.name?.toLowerCase().includes('photo')
    );
    
    if (memorialPhotoField) {
      console.log('🎉 FOUND memorial_photo field!\n');
      console.log('Field Details:');
      console.log(`  ID: ${memorialPhotoField.id}`);
      console.log(`  Name: ${memorialPhotoField.name}`);
      console.log(`  Key: ${memorialPhotoField.fieldKey}`);
      console.log(`  Type: ${memorialPhotoField.dataType}`);
      console.log('');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📋 COPY THIS VALUE TO YOUR .env FILE:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('');
      console.log(`GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID=${memorialPhotoField.id}`);
      console.log('');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    } else {
      console.log('❌ memorial_photo field NOT found\n');
      console.log('Available custom fields:');
      data.customFields.forEach((field: any, index: number) => {
        console.log(`\n${index + 1}. ${field.name}`);
        console.log(`   ID: ${field.id}`);
        console.log(`   Key: ${field.fieldKey}`);
        console.log(`   Type: ${field.dataType}`);
      });
      console.log('\n⚠️  Please verify the field key is exactly "memorial_photo" in GoHighLevel');
    }
    
  } catch (error) {
    console.error('❌ Error fetching custom fields:', error);
  }
}

fetchMemorialPhotoFieldId();
