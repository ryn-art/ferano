// Test if we have v2 API access at all

const GOHIGHLEVEL_API_KEY = process.env.GOHIGHLEVEL_API_KEY!;
const GOHIGHLEVEL_LOCATION_ID = process.env.GOHIGHLEVEL_LOCATION_ID!;

const V1_BASE_URL = 'https://rest.gohighlevel.com/v1';
const V2_BASE_URL = 'https://services.leadconnectorhq.com';

async function testApiAccess() {
  console.log('🧪 Testing GoHighLevel API access...\n');
  
  // Test v1 API
  console.log('1️⃣ Testing v1 API (known working):');
  console.log(`   GET ${V1_BASE_URL}/contacts/?locationId=${GOHIGHLEVEL_LOCATION_ID}&limit=1`);
  
  try {
    const v1Response = await fetch(`${V1_BASE_URL}/contacts/?locationId=${GOHIGHLEVEL_LOCATION_ID}&limit=1`, {
      headers: {
        'Authorization': `Bearer ${GOHIGHLEVEL_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`   Status: ${v1Response.status}`);
    if (v1Response.ok) {
      const data = await v1Response.json();
      console.log(`   ✅ v1 API working - Got ${data.contacts?.length || 0} contacts\n`);
    } else {
      console.log(`   ❌ v1 API failed\n`);
    }
  } catch (error) {
    console.log(`   ❌ v1 API error: ${error}\n`);
  }
  
  // Test v2 API with different endpoints
  const v2Endpoints = [
    `/locations/${GOHIGHLEVEL_LOCATION_ID}/customFields`,
    `/locations/${GOHIGHLEVEL_LOCATION_ID}/custom-fields`,
    `/contacts?locationId=${GOHIGHLEVEL_LOCATION_ID}&limit=1`
  ];
  
  console.log('2️⃣ Testing v2 API endpoints:\n');
  
  for (const endpoint of v2Endpoints) {
    const url = `${V2_BASE_URL}${endpoint}`;
    console.log(`   Testing: ${endpoint}`);
    
    try {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${GOHIGHLEVEL_API_KEY}`,
          'Version': '2021-07-28',
          'Accept': 'application/json'
        }
      });
      
      console.log(`   Status: ${response.status}`);
      
      if (response.ok) {
        console.log(`   ✅ Endpoint available\n`);
      } else {
        const errorText = await response.text();
        console.log(`   ❌ Failed: ${errorText.substring(0, 100)}\n`);
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error}\n`);
    }
  }
  
  console.log('\n💡 Conclusion:');
  console.log('   If v2 API returns 404 for all endpoints, it likely means:');
  console.log('   1. The API key is v1-only (need to generate v2 API key)');
  console.log('   2. Or v2 API requires different authentication method');
  console.log('   3. Or the account doesn\'t have v2 API access enabled');
}

testApiAccess();
