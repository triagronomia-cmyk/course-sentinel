import crypto from "crypto";
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const envAdminPwd = process.env.ADMIN_PASSWORD?.trim();
  const adminHash = await bcrypt.hash(envAdminPwd || crypto.randomBytes(16).toString('base64url'), 10);
  const demoEnabled = process.env.ENABLE_DEMO_SEED === 'true';
  const demoHash = await bcrypt.hash(process.env.DEMO_PASSWORD?.trim() || crypto.randomBytes(16).toString('base64url'), 10);

  await prisma.user.upsert({
    where: { email: 'admin@triagronomia.it' },
    update: envAdminPwd ? { passwordHash: adminHash, isActive: true } : {},
    create: {
      email: 'admin@triagronomia.it',
      passwordHash: adminHash,
      fullName: 'Andrea — Triagronomia Admin',
      globalRole: 'ADMIN',
      language: 'IT',
    },
  });

  const course = await prisma.course.upsert({
    where: { slug: 'golf-demo' },
    update: {},
    create: {
      name: 'Golf Club Demo',
      slug: 'golf-demo',
      country: 'IT',
      timezone: 'Europe/Rome',
      latitude: 44.9317,
      longitude: 6.7539,
      licenseStatus: 'ACTIVE',
      planName: 'ENTERPRISE',
      licenseExpiresAt: new Date('2028-12-31T23:59:59.000Z'),
      billingNotes: 'OPERATIONS,IRRIGATION_WEATHER,FINANCIAL_CONTROL',
      irrigationConfig: { create: {} },
    },
  });

  const areas = [
    { code: 'GREEN', nameIt: 'Green', nameEn: 'Greens', nameFr: 'Greens', surfaceM2: 1200, sortOrder: 1 },
    { code: 'COLLAR', nameIt: 'Collar', nameEn: 'Collars', nameFr: 'Colliers', surfaceM2: 400, sortOrder: 2 },
    { code: 'TEE', nameIt: 'Tee', nameEn: 'Tees', nameFr: 'Départs', surfaceM2: 600, sortOrder: 3 },
    { code: 'FAIRWAY', nameIt: 'Fairway', nameEn: 'Fairways', nameFr: 'Fairways', surfaceM2: 8500, sortOrder: 4 },
    { code: 'ROUGH', nameIt: 'Rough', nameEn: 'Rough', nameFr: 'Rough', surfaceM2: 15000, sortOrder: 5 },
    { code: 'OFFICINA', nameIt: 'Officina', nameEn: 'Workshop', nameFr: 'Atelier', surfaceM2: 0, sortOrder: 6 },
  ];

  for (const a of areas) {
    await prisma.courseArea.upsert({
      where: { courseId_code: { courseId: course.id, code: a.code } },
      update: {},
      create: { courseId: course.id, ...a },
    });
  }

  const works = [
    { code: 'TAGLIO', nameIt: 'Taglio', nameEn: 'Mowing', nameFr: 'Tonte', sortOrder: 1 },
    { code: 'CONCIMAZIONE', nameIt: 'Concimazione', nameEn: 'Fertilization', nameFr: 'Fertilisation', sortOrder: 2 },
    { code: 'TRATTAMENTO', nameIt: 'Trattamento', nameEn: 'Spraying', nameFr: 'Traitement', sortOrder: 3 },
    { code: 'IRRIGAZIONE', nameIt: 'Irrigazione Manuale', nameEn: 'Hand Watering', nameFr: 'Arrosage Manuel', sortOrder: 4 },
    { code: 'MANUTENZIONE', nameIt: 'Manutenzione', nameEn: 'Maintenance', nameFr: 'Maintenance', sortOrder: 5 },
  ];

  for (const w of works) {
    await prisma.workType.upsert({
      where: { courseId_code: { courseId: course.id, code: w.code } },
      update: {},
      create: { courseId: course.id, ...w },
    });
  }

  await prisma.employee.createMany({
    skipDuplicates: true,
    data: [
      { courseId: course.id, code: 'P1', fullName: 'Operatore 1', hourlyCost: 18 },
      { courseId: course.id, code: 'P2', fullName: 'Operatore 2', hourlyCost: 17 },
    ],
  });

  await prisma.fuelPrice.upsert({
    where: { courseId_fuelType: { courseId: course.id, fuelType: 'GASOLIO' } },
    update: {},
    create: { courseId: course.id, fuelType: 'GASOLIO', pricePerL: 1.85 },
  });

  const demoUsers = [
    { email: 'direzione@demo.it', fullName: 'Direzione Club', role: 'DIREZIONE' as const },
    { email: 'agronomo@demo.it', fullName: 'Agronomo Consulente', role: 'AGRONOMO' as const },
    { email: 'superintendent@demo.it', fullName: 'Capo Giardiniere', role: 'SUPERINTENDENT' as const },
    { email: 'greenkeeper@demo.it', fullName: 'Operatore Campo', role: 'GREENKEEPER' as const },
  ];

  for (const u of demoUsers) {
    if (demoEnabled) {
      const user = await prisma.user.upsert({
        where: { email: u.email },
        update: { isActive: true },
        create: { email: u.email, passwordHash: demoHash, fullName: u.fullName, globalRole: u.role },
      });
      await prisma.courseMembership.upsert({
        where: { userId_courseId: { userId: user.id, courseId: course.id } },
        update: { role: u.role },
        create: { userId: user.id, courseId: course.id, role: u.role },
      });
    } else {
      await prisma.user.updateMany({ where: { email: u.email }, data: { isActive: false } });
    }
  }

  console.log('Seed Course-Sentinel completato!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
