// Workaround: Upload a test photo manually in GoHighLevel UI first,
// then fetch that contact to see the memorial_photo field ID

const GOHIGHLEVEL_API_KEY = process.env.GOHIGHLEVEL_API_KEY!;
const V1_BASE_URL = 'https://rest.gohighlevel.com/v1';

async function findMemorialPhotoFieldId() {
  console.log('🔍 Looking for memorial_photo field ID in contacts...\n');
  console.log('📝 Instructions:');
  console.log('   1. Go to GoHighLevel');
  console.log('   2. Open any contact');
  console.log('   3. Upload a test photo to the "Memorial Photo" field');
  console.log('   4. Note the contact ID');
  console.log('   5. Run this script with: CONTACT_ID=<id> npx tsx get-field-id-workaround.ts\n');
  
  const contactId = process.env.CONTACT_ID;
  
  if (!contactId) {
    console.log('❌ Please provide CONTACT_ID environment variable');
    console.log('   Example: CONTACT_ID=P3aMr9twrHXeS9m5YQzc npx tsx get-field-id-workaround.ts');
    return;
  }
  
  console.log(`📡 Fetching contact: ${contactId}\n`);
  
  try {
    const response = await fetch(`${V1_BASE_URL}/contacts/${contactId}`, {
      headers: {
        'Authorization': `Bearer ${GOHIGHLEVEL_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      console.error(`❌ Failed: ${response.status}`);
      return;
    }
    
    const data = await response.json();
    const contact = data.contact;
    
    console.log(`✅ Contact: ${contact.firstName} ${contact.lastName}\n`);
    console.log('📋 Custom fields:\n');
    
    if (!contact.customField || contact.customField.length === 0) {
      console.log('⚠️  No custom fields found on this contact');
      return;
    }
    
    // Look for a field with a URL value (likely a file upload)
    const fileFields = contact.customField.filter((field: any) => 
      typeof field.value === 'string' && 
      (field.value.startsWith('http') || field.value.includes('gohighlevel'))
    );
    
    if (fileFields.length > 0) {
      console.log('🎉 Found potential file upload field(s):\n');
      fileFields.forEach((field: any) => {
        console.log(`Field ID: ${field.id}`);
        console.log(`Value: ${field.value}`);
        console.log('');
      });
      
      if (fileFields.length === 1) {
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📋 COPY THIS VALUE TO YOUR .env FILE:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('');
        console.log(`GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID=${fileFields[0].id}`);
        console.log('');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      } else {
        console.log('⚠️  Multiple file fields found. Please verify which one is memorial_photo');
      }
    } else {
      console.log('❌ No file upload fields found on this contact');
      console.log('   Make sure you uploaded a photo to the Memorial Photo field first');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

findMemorialPhotoFieldId();
