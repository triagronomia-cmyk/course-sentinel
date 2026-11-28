import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma, LicenseStatus, Role } from '@course-sentinel/db';
import { AuthedRequest, requireAuth } from '../middleware/auth';

export const adminRouter = Router();

adminRouter.use(requireAuth, (req: AuthedRequest, res, next) => {
  if (req.user?.globalRole !== 'ADMIN') {
    return res.status(403).json({ ok: false, error: 'ADMIN_ONLY' });
  }
  next();
});

adminRouter.get('/courses', async (_req, res) => {
  const courses = await prisma.course.findMany({
    orderBy: { name: 'asc' },
    include: {
      billingRecords: { orderBy: { paidAt: 'desc' }, take: 5 },
      _count: { select: { workLogs: true, memberships: true } },
    },
  });
  res.json({ ok: true, courses });
});

adminRouter.post('/courses', async (req, res) => {
  const { name, slug, country, timezone, latitude, longitude, planName, licenseExpiresAt, modules } = req.body;
  const course = await prisma.course.create({
    data: {
      name,
      slug,
      country: country || 'IT',
      timezone: timezone || 'Europe/Rome',
      latitude: Number(latitude),
      longitude: Number(longitude),
      planName: planName || 'PRO',
      licenseStatus: 'ACTIVE',
      licenseExpiresAt: new Date(licenseExpiresAt),
      billingNotes: Array.isArray(modules) ? modules.join(',') : 'OPERATIONS,IRRIGATION_WEATHER,FINANCIAL_CONTROL',
      irrigationConfig: { create: {} },
    },
  });
  res.json({ ok: true, course });
});

adminRouter.patch('/courses/:id/license', async (req, res) => {
  const { licenseStatus, licenseExpiresAt, planName, modules } = req.body;
  const course = await prisma.course.update({
    where: { id: req.params.id },
    data: {
      ...(licenseStatus ? { licenseStatus: licenseStatus as LicenseStatus } : {}),
      ...(licenseExpiresAt ? { licenseExpiresAt: new Date(licenseExpiresAt) } : {}),
      ...(planName ? { planName } : {}),
      ...(Array.isArray(modules) ? { billingNotes: modules.join(',') } : {}),
    },
  });
  res.json({ ok: true, course });
});

adminRouter.post('/courses/:id/payments', async (req, res) => {
  const { amountEur, validUntil, method, invoiceRef, notes } = req.body;
  const payment = await prisma.billingRecord.create({
    data: {
      courseId: req.params.id,
      amountEur: Number(amountEur),
      validUntil: new Date(validUntil),
      method,
      invoiceRef,
      notes,
    },
  });
  await prisma.course.update({
    where: { id: req.params.id },
    data: { licenseStatus: 'ACTIVE', licenseExpiresAt: new Date(validUntil) },
  });
  res.json({ ok: true, payment });
});

adminRouter.post('/users/assign', async (req, res) => {
  const { email, fullName, password, globalRole, courseId, courseRole } = req.body;
  const normalizedEmail = String(email).toLowerCase().trim();
  const hash = password ? await bcrypt.hash(String(password), 10) : await bcrypt.hash('Changeme123!', 10);

  const user = await prisma.user.upsert({
    where: { email: normalizedEmail },
    update: { fullName, ...(password ? { passwordHash: hash } : {}) },
    create: {
      email: normalizedEmail,
      fullName,
      passwordHash: hash,
      globalRole: (globalRole as Role) || 'GREENKEEPER',
    },
  });

  if (courseId && courseRole) {
    await prisma.courseMembership.upsert({
      where: { userId_courseId: { userId: user.id, courseId } },
      update: { role: courseRole as Role },
      create: { userId: user.id, courseId, role: courseRole as Role },
    });
  }

  res.json({ ok: true, userId: user.id });
});
