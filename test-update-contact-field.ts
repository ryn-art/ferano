// Test: Update contact with a custom field value to see if we can find the memorial_photo field ID

const GOHIGHLEVEL_API_KEY = process.env.GOHIGHLEVEL_API_KEY!;
const BASE_URL = 'https://rest.gohighlevel.com/v1';
const CONTACT_ID = 'P3aMr9twrHXeS9m5YQzc';

async function listContactCustomFields() {
  console.log('🔍 Getting contact custom fields...\n');
  
  try {
    const response = await fetch(`${BASE_URL}/contacts/${CONTACT_ID}`, {
      headers: {
        'Authorization': `Bearer ${GOHIGHLEVEL_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      console.error(`Failed: ${response.status}`);
      return;
    }

    const data = await response.json();
    const contact = data.contact;
    
    console.log(`Name: ${contact.firstName} ${contact.lastName}`);
    console.log(`Email: ${contact.email}\n`);
    
    console.log('📋 All custom fields on this contact:\n');
    
    if (Array.isArray(contact.customField)) {
      contact.customField.forEach((field: any, index: number) => {
        console.log(`${index + 1}. Field ID: ${field.id}`);
        const valuePreview = typeof field.value === 'string' && field.value.length > 80 
          ? field.value.substring(0, 80) + '...' 
          : field.value;
        console.log(`   Value: ${valuePreview}`);
        
        // Try to identify what each field might be based on value
        if (field.value === 'EL-251031-00001') console.log('   ^ Likely: order_id');
        if (field.value === 'DIY Tombstone') console.log('   ^ Likely: supplier_name');
        if (field.value === 'Noma Sumi') console.log('   ^ Likely: deceased_name');
        if (field.value === 'EL014') console.log('   ^ Likely: design_id');
        if (field.value === 'pending') console.log('   ^ Likely: payment_status');
        if (field.value === 'factory-pickup') console.log('   ^ Likely: delivery_method');
        
        console.log('');
      });
      
      console.log(`\n💡 Total: ${contact.customField.length} custom fields`);
      console.log(`\n🔎 IMPORTANT: The memorial_photo field is NOT in this list!`);
      console.log(`This means either:`);
      console.log(`1. The field exists but has no value yet (file upload fields may not show up)`);
      console.log(`2. The field hasn't been created in GoHighLevel settings`);
      console.log(`\n📝 Action needed: Please create the "Memorial Photo" custom field in GoHighLevel:`);
      console.log(`   - Go to Settings > Custom Fields`);
      console.log(`   - Create new field: Type = "File Upload", Key = "memorial_photo"`);
      console.log(`   - Then we can get its ID`);
      
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

listContactCustomFields();
