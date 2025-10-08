import { db } from './db';
import { tombstoneDesigns, supplierBranding, customizationPricing, premiumDesigns } from '@shared/schema';
import { eq } from 'drizzle-orm';

async function seed() {
  console.log('🌱 Starting database seed...');

  // Check if designs already exist
  const existingDesigns = await db.query.tombstoneDesigns.findMany();
  
  if (existingDesigns.length === 0) {
    console.log('📦 Seeding tombstone designs...');
    // Insert all premium designs
    for (const design of premiumDesigns) {
      await db.insert(tombstoneDesigns).values({
        ...design,
        createdAt: new Date(),
      });
    }
    console.log(`✅ Seeded ${premiumDesigns.length} tombstone designs`);
  } else {
    console.log(`ℹ️  Skipping designs - ${existingDesigns.length} already exist`);
  }

  // Check if default supplier exists
  const existingSuppliers = await db.query.supplierBranding.findMany();
  
  if (existingSuppliers.length === 0) {
    console.log('🏢 Seeding default supplier branding...');
    // Create default supplier for *.replit.dev
    await db.insert(supplierBranding).values({
      domain: '*.replit.dev',
      supplierId: 'd2d-generic',
      supplierName: 'D2D Memorial (Generic)',
      logoUrl: null,
      primaryColor: '#8B7355',
      secondaryColor: '#D4AF37',
      contactEmail: 'info@d2dmemorial.co.za',
      contactPhone: '+27 11 555 9999',
      notificationEmails: ['orders@d2dmemorial.co.za'],
      isActive: true,
    });
    console.log('✅ Seeded default supplier branding');
  } else {
    console.log(`ℹ️  Skipping suppliers - ${existingSuppliers.length} already exist`);
  }

  // Check if customization pricing exists
  const existingPricing = await db.query.customizationPricing.findMany();
  
  if (existingPricing.length === 0) {
    console.log('💰 Seeding customization pricing...');
    
    const pricingData = [
      {
        itemType: 'engraved_name',
        name: 'Engraved Name on Base',
        description: 'Professional engraving of name on the base block',
        price: 125000, // R1,250 in cents
        isActive: true,
      },
      {
        itemType: 'engraved_pillars',
        name: 'Engraved Pillars',
        description: 'Decorative engraved pillar columns',
        price: 135000, // R1,350 in cents
        isActive: true,
      },
      {
        itemType: 'polished_back',
        name: 'Polished Back',
        description: 'Premium polished finish on the reverse side',
        price: 175000, // R1,750 in cents
        isActive: true,
      },
      {
        itemType: 'delivery',
        name: 'Delivery Service',
        description: 'Professional delivery to your location',
        price: 75000, // R750 in cents
        isActive: true,
      },
      {
        itemType: 'installation',
        name: 'Professional Installation',
        description: 'Complete installation service at the burial site',
        price: 195000, // R1,950 in cents
        isActive: true,
      },
    ];

    for (const pricing of pricingData) {
      await db.insert(customizationPricing).values(pricing);
    }
    
    console.log(`✅ Seeded ${pricingData.length} customization pricing items`);
  } else {
    console.log(`ℹ️  Skipping pricing - ${existingPricing.length} items already exist`);
  }

  console.log('✨ Database seed complete!');
}

seed()
  .then(() => {
    console.log('✅ Seed successful');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  });
