import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Only ensure default platform operational parameters exist (zero fake/dummy sample records)
  await prisma.platformSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      gold_price_per_gram: 1350000n,
      fitrah_per_soul: 45000n,
      disbursement_ratio_pct: 91,
    },
  });

  console.log('Seed pengaturan dasar ZIFORA selesai (tanpa data dummy).');
}

main()
  .catch((err) => {
    console.error('Gagal melakukan seed ZIFORA:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
