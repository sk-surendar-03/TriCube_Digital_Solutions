'use strict';
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Phase 2 default data…');

  // ── Social Links ────────────────────────────────────────────────────────────
  const socialLinks = [
    { platform: 'whatsapp', url: '919360978079', isEnabled: true, sortOrder: 1 },
    { platform: 'instagram', url: 'https://www.instagram.com/tricube_digital_solutions', isEnabled: true, sortOrder: 2 },
    { platform: 'linkedin', url: 'https://www.linkedin.com/in/tri-cube-digital-solutions-undefined-061547407', isEnabled: true, sortOrder: 3 },
  ];

  for (const link of socialLinks) {
    await prisma.socialLink.upsert({
      where: { platform: link.platform },
      update: link,
      create: link,
    });
  }
  console.log('✓ Social links seeded');

  // ── Promotion (SkillUp) ─────────────────────────────────────────────────────
  await prisma.promotion.upsert({
    where: { slug: 'skillup' },
    update: {
      isEnabled: true,
      heading: 'Upgrade Your Skills. Build Your Future.',
      description: 'Explore professional courses and learning opportunities with SkillUp.',
      ctaLabel: 'Explore SkillUp',
      ctaUrl: 'https://www.skillups.co.in/',
      logoUrl: '/assets/clients/skillup.png',
      badgeText: 'Partner',
      scrollThreshold: 300,
    },
    create: {
      slug: 'skillup',
      isEnabled: true,
      heading: 'Upgrade Your Skills. Build Your Future.',
      description: 'Explore professional courses and learning opportunities with SkillUp.',
      ctaLabel: 'Explore SkillUp',
      ctaUrl: 'https://www.skillups.co.in/',
      logoUrl: '/assets/clients/skillup.png',
      badgeText: 'Partner',
      scrollThreshold: 300,
    },
  });
  console.log('✓ SkillUp promotion seeded');

  console.log('\nPhase 2 seed complete.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
