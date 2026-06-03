/* eslint-disable @typescript-eslint/no-explicit-any */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function migrateImages() {
  console.log('🚀 Starting image migration to array...');

  const products = await (prisma.product as any).findMany();
  let count = 0;

  for (const product of products) {
    if (product.images && typeof product.images === 'string') {
      await (prisma.product as any).update({
        where: { id: product.id },
        data: {
          images: [product.images],
        },
      });
      console.log(`✅ Migrated: ${product.name} (${product.id})`);
      count++;
    }
  }

  console.log(`🎉 Migration complete! ${count} products updated.`);
  process.exit(0);
}

migrateImages().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
