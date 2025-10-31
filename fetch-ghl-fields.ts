// Script to fetch all custom fields from GoHighLevel and find the memorial_photo field ID

const GOHIGHLEVEL_API_KEY = process.env.GOHIGHLEVEL_API_KEY;
const GOHIGHLEVEL_LOCATION_ID = process.env.GOHIGHLEVEL_LOCATION_ID;
const BASE_URL = 'https://rest.gohighlevel.com/v1';

async function fetchCustomFields() {
  if (!GOHIGHLEVEL_API_KEY || !GOHIGHLEVEL_LOCATION_ID) {
    console.error('❌ Missing GOHIGHLEVEL_API_KEY or GOHIGHLEVEL_LOCATION_ID');
    return;
  }

  console.log('🔍 V1 API doesnt have custom fields endpoint - using workaround...\n');
  console.log(`Strategy: Get an existing contact to see custom field IDs\n`);

  try {
    // Get an existing contact that should have custom fields
    // Using the contact ID from the most recent order
    const contactId = 'P3aMr9twrHXeS9m5YQzc';
    
    console.log(`📡 Fetching contact ${contactId}...\n`);
    
    const response = await fetch(`${BASE_URL}/contacts/${contactId}`, {
      headers: {
        'Authorization': `Bearer ${GOHIGHLEVEL_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`Status: ${response.status}`);

    if (response.ok) {
      const data = await response.json();
      console.log('\n✅ Contact retrieved!\n');
      
      // Show custom fields structure
      if (data.contact && data.contact.customField) {
        console.log('📋 Custom fields on this contact:');
        console.log(JSON.stringify(data.contact.customField, null, 2));
        
        console.log('\n💡 The field IDs are the keys in the customField object above.');
        console.log('Look for your memorial_photo field and copy its ID.\n');
        
        // Try to find fields that might be the memorial photo
        const customFields = data.contact.customField;
        Object.keys(customFields).forEach(fieldId => {
          const value = customFields[fieldId];
          console.log(`Field ID: ${fieldId}`);
          console.log(`Value: ${typeof value === 'string' && value.length > 100 ? value.substring(0, 100) + '...' : value}`);
          console.log('---');
        });
      } else {
        console.log('⚠️ No customField object found on contact');
        console.log('Full contact data:');
        console.log(JSON.stringify(data, null, 2));
      }
    } else {
      const errorText = await response.text();
      console.log(`❌ Failed: ${errorText}`);
    }

  } catch (error) {
    console.error('❌ Failed:', error);
  }
}

fetchCustomFields();
