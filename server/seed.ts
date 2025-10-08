import { db } from './db';
import { tombstoneDesigns, supplierBranding, premiumDesigns } from '@shared/schema';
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
