'use strict';
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Phase 3 client logos…');

  const clients = [
    {
      name: 'Hawklyn Tech',
      logoUrl: '/assets/clients/hawklyn-tech-transparent.png',
      websiteUrl: 'https://www.hawklyntech.in/',
      altText: 'Hawklyn Tech',
      isEnabled: true,
      sortOrder: 1,
    },
    {
      name: 'SkillUp',
      logoUrl: '/assets/clients/skillup.png',
      websiteUrl: 'https://www.skillups.co.in/',
      altText: 'SkillUp',
      isEnabled: true,
      sortOrder: 2,
    },
    {
      name: 'JAS 3D Printing',
      logoUrl: '/assets/clients/jas-3d-printing.png',
      websiteUrl: 'https://jasvel3dmakers.co.in/',
      altText: 'JAS 3D Printing',
      isEnabled: true,
      sortOrder: 3,
    },
  ];

  for (const client of clients) {
    const existing = await prisma.clientLogo.findFirst({ where: { name: client.name } });
    if (existing) {
      await prisma.clientLogo.update({ where: { id: existing.id }, data: client });
      console.log(`  ✓ Updated: ${client.name}`);
    } else {
      await prisma.clientLogo.create({ data: client });
      console.log(`  ✓ Created: ${client.name}`);
    }
  }

  console.log('\nPhase 3 seed complete.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
