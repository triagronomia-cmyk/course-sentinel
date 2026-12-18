import crypto from "crypto";
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma, LicenseStatus, Role, FuelType, SectorType, MachineCategory } from '@course-sentinel/db';
import { AuthedRequest, requireAuth } from '../middleware/auth';

export const adminRouter = Router();
adminRouter.use(requireAuth, (req: AuthedRequest, res, next) => {
  if (req.user?.globalRole !== 'ADMIN') return res.status(403).json({ ok: false, error: 'ADMIN_ONLY' });
  next();
});

adminRouter.get('/courses', async (_req, res) => {
  const courses = await prisma.course.findMany({
    orderBy: { name: 'asc' },
    include: { billingRecords: { orderBy: { paidAt: 'desc' }, take: 5 }, _count: { select: { workLogs: true, memberships: true, areas: true, machines: true } } },
  });
  res.json({ ok: true, courses });
});

adminRouter.post('/courses', async (req, res) => {
  const { name, slug, sectorType, country, timezone, latitude, longitude, planName, licenseExpiresAt, modules } = req.body;
  const course = await prisma.course.create({
    data: {
      name, slug, sectorType: (sectorType as SectorType) || 'GOLF',
      country: country || 'IT', timezone: timezone || 'Europe/Rome',
      latitude: Number(latitude), longitude: Number(longitude), planName: planName || 'PRO',
      licenseStatus: 'ACTIVE', licenseExpiresAt: new Date(licenseExpiresAt),
      billingNotes: Array.isArray(modules) ? modules.join(',') : 'OPERATIONS,IRRIGATION_WEATHER,FINANCIAL_CONTROL',
      irrigationConfig: { create: {} },
    },
  });
  res.json({ ok: true, course });
});

adminRouter.patch('/courses/:id/license', async (req, res) => {
  const { licenseStatus, licenseExpiresAt, planName, modules, sectorType } = req.body;
  const course = await prisma.course.update({
    where: { id: req.params.id },
    data: {
      ...(licenseStatus ? { licenseStatus: licenseStatus as LicenseStatus } : {}),
      ...(licenseExpiresAt ? { licenseExpiresAt: new Date(licenseExpiresAt) } : {}),
      ...(planName ? { planName } : {}),
      ...(sectorType ? { sectorType: sectorType as SectorType } : {}),
      ...(Array.isArray(modules) ? { billingNotes: modules.join(',') } : {}),
    },
  });
  res.json({ ok: true, course });
});


adminRouter.get('/courses/:id/setup', async (req, res) => {
  const course = await prisma.course.findUnique({
    where: { id: req.params.id },
    include: {
      sites: { orderBy: { sortOrder: 'asc' } },
      areas: { orderBy: { sortOrder: 'asc' }, include: { site: { select: { id: true, name: true } } } },
      workTypes: { orderBy: { sortOrder: 'asc' } },
      machines: { orderBy: { name: 'asc' } },
      attachments: { orderBy: { name: 'asc' } },
      employees: { orderBy: { fullName: 'asc' }, include: { user: { select: { id: true, email: true } } } },
      products: { orderBy: { name: 'asc' } },
      fuelPrices: true, irrigationConfig: true,
      memberships: { include: { user: { select: { id: true, email: true, fullName: true } } } },
      lookupWorkArea: true, lookupWorkMachine: true, lookupMachineArea: true, lookupWorkAttach: true,
    },
  });
  res.json({ ok: true, course });
});

adminRouter.post('/courses/:id/items', async (req, res) => {
  const courseId = req.params.id;
  const { kind, data } = req.body;
  if (kind === 'site') await prisma.site.create({ data: { courseId, name: data.name, clientName: data.clientName || null, address: data.address || null, notes: data.notes || null, sortOrder: Number(data.sortOrder) || 0 } });
  if (kind === 'area') await prisma.courseArea.create({ data: { courseId, siteId: data.siteId || null, code: data.code.toUpperCase(), nameIt: data.nameIt, nameEn: data.nameEn || data.nameIt, nameFr: data.nameFr || data.nameIt, surfaceM2: Number(data.surfaceM2) || 0, isRobotCovered: Boolean(data.isRobotCovered), sortOrder: Number(data.sortOrder) || 0 } });
  if (kind === 'workType') await prisma.workType.create({ data: { courseId, code: data.code.toUpperCase(), nameIt: data.nameIt, nameEn: data.nameEn || data.nameIt, nameFr: data.nameFr || data.nameIt, sortOrder: Number(data.sortOrder) || 0 } });
  if (kind === 'machine') {
    const isRobot = Boolean(data.isAutonomousRobot) || data.category === 'ROBOT';
    await prisma.machine.create({
      data: {
        courseId, name: data.name, brand: data.brand || null, model: data.model || null, serialNumber: data.serialNumber || null,
        category: (data.category as MachineCategory) || (isRobot ? 'ROBOT' : 'TRACTOR'), isAutonomousRobot: isRobot,
        initialHours: Number(data.initialHours) || 0, hourlyCost: Number(data.hourlyCost) || 0,
        fuelType: (data.fuelType as FuelType) || (isRobot ? 'ELETTRICO' : 'GASOLIO'),
        serviceIntervalHrs: Number(data.serviceIntervalHrs) || 250,
        bladeChangeIntervalHrs: data.bladeChangeIntervalHrs ? Number(data.bladeChangeIntervalHrs) : null,
      },
    });
  }
  if (kind === 'attachment') await prisma.attachment.create({ data: { courseId, name: data.name, hourlyCost: Number(data.hourlyCost) || 0 } });
  if (kind === 'employee') {
    let linkedUserId: string | null = null;
    if (data.email) {
      const normalizedEmail = String(data.email).toLowerCase().trim();
      let u = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (!u) {
        const hash = await bcrypt.hash(String(data.password || crypto.randomBytes(12).toString('base64url')), 10);
        u = await prisma.user.create({ data: { email: normalizedEmail, fullName: data.fullName, passwordHash: hash, globalRole: 'GREENKEEPER' } });
      }
      await prisma.courseMembership.upsert({ where: { userId_courseId: { userId: u.id, courseId } }, update: {}, create: { userId: u.id, courseId, role: 'GREENKEEPER' } });
      linkedUserId = u.id;
    }
    await prisma.employee.create({ data: { courseId, userId: linkedUserId, code: data.code || null, pinCode: data.pinCode || null, fullName: data.fullName, hourlyCost: Number(data.hourlyCost) || 0 } });
  }
  if (kind === 'product') { const s = Number(data.initialStock) || 0; await prisma.product.create({ data: { courseId, name: data.name, unit: data.unit || 'kg', initialStock: s, currentStock: s, minThreshold: Number(data.minThreshold) || 0, unitPrice: Number(data.unitPrice) || 0 } }); }
  if (kind === 'fuel') await prisma.fuelPrice.upsert({ where: { courseId_fuelType: { courseId, fuelType: data.fuelType as FuelType } }, update: { pricePerL: Number(data.pricePerL) }, create: { courseId, fuelType: data.fuelType as FuelType, pricePerL: Number(data.pricePerL) } });
  if (kind === 'irrigation') await prisma.irrigationConfig.upsert({ where: { courseId }, update: { sprinklerFlowLh: Number(data.sprinklerFlowLh), systemEfficiency: Number(data.systemEfficiency), deficitThresholdMm: Number(data.deficitThresholdMm), highWindAlertKmh: Number(data.highWindAlertKmh) }, create: { courseId, sprinklerFlowLh: Number(data.sprinklerFlowLh) || 450, systemEfficiency: Number(data.systemEfficiency) || 0.8, deficitThresholdMm: Number(data.deficitThresholdMm) || 1.5, highWindAlertKmh: Number(data.highWindAlertKmh) || 20 } });
  res.json({ ok: true });
});

adminRouter.delete('/courses/:id/items/:kind/:itemId', async (req, res) => {
  const { kind, itemId } = req.params;
  if (kind === 'site') await prisma.site.delete({ where: { id: itemId } });
  if (kind === 'area') await prisma.courseArea.delete({ where: { id: itemId } });
  if (kind === 'workType') await prisma.workType.delete({ where: { id: itemId } });
  if (kind === 'machine') await prisma.machine.delete({ where: { id: itemId } });
  if (kind === 'attachment') await prisma.attachment.delete({ where: { id: itemId } });
  if (kind === 'employee') await prisma.employee.delete({ where: { id: itemId } });
  if (kind === 'product') await prisma.product.delete({ where: { id: itemId } });
  if (kind === 'membership') await prisma.courseMembership.delete({ where: { id: itemId } });
  res.json({ ok: true });
});

adminRouter.post('/courses/:id/lookups/toggle', async (req, res) => {
  const courseId = req.params.id;
  const { type, workTypeId, areaId, machineId, attachmentId } = req.body;
  if (type === 'WORK_AREA') {
    const ex = await prisma.lookupWorkArea.findUnique({ where: { courseId_workTypeId_areaId: { courseId, workTypeId, areaId } } });
    ex ? await prisma.lookupWorkArea.delete({ where: { id: ex.id } }) : await prisma.lookupWorkArea.create({ data: { courseId, workTypeId, areaId } });
  } else if (type === 'WORK_MACHINE') {
    const ex = await prisma.lookupWorkMachine.findUnique({ where: { courseId_workTypeId_machineId: { courseId, workTypeId, machineId } } });
    ex ? await prisma.lookupWorkMachine.delete({ where: { id: ex.id } }) : await prisma.lookupWorkMachine.create({ data: { courseId, workTypeId, machineId } });
  } else if (type === 'MACHINE_AREA') {
    const ex = await prisma.lookupMachineArea.findUnique({ where: { courseId_machineId_areaId: { courseId, machineId, areaId } } });
    ex ? await prisma.lookupMachineArea.delete({ where: { id: ex.id } }) : await prisma.lookupMachineArea.create({ data: { courseId, machineId, areaId } });
  } else if (type === 'WORK_ATTACHMENT') {
    const ex = await prisma.lookupWorkAttachment.findUnique({ where: { courseId_workTypeId_attachmentId: { courseId, workTypeId, attachmentId } } });
    ex ? await prisma.lookupWorkAttachment.delete({ where: { id: ex.id } }) : await prisma.lookupWorkAttachment.create({ data: { courseId, workTypeId, attachmentId } });
  }
  res.json({ ok: true });
});

adminRouter.post('/users/assign', async (req, res) => {
  const { email, fullName, password, globalRole, courseId, courseRole, employeeId } = req.body;
  const normalizedEmail = String(email).toLowerCase().trim();
  let user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    const hash = await bcrypt.hash(String(password || crypto.randomBytes(12).toString('base64url')), 10);
    user = await prisma.user.create({ data: { email: normalizedEmail, fullName: fullName || normalizedEmail, passwordHash: hash, globalRole: (globalRole as Role) || 'GREENKEEPER' } });
  }
  if (courseId && courseRole) {
    await prisma.courseMembership.upsert({ where: { userId_courseId: { userId: user.id, courseId } }, update: { role: courseRole as Role }, create: { userId: user.id, courseId, role: courseRole as Role } });
    if (employeeId) await prisma.employee.updateMany({ where: { id: employeeId, courseId }, data: { userId: user.id } });
  }
  res.json({ ok: true, userId: user.id });
});

adminRouter.patch('/courses/:id/items/:kind/:itemId', async (req, res) => {
  const { kind, itemId } = req.params;
  const { addStock, unitPrice, hourlyCost, surfaceM2, pinCode, serialNumber, brand, model, isRobotCovered, siteId, hourBankBalance } = req.body;
  if (kind === 'product') await prisma.product.update({ where: { id: itemId }, data: { ...(addStock ? { currentStock: { increment: Number(addStock) } } : {}), ...(unitPrice !== undefined ? { unitPrice: Number(unitPrice) } : {}) } });
  if (kind === 'machine') await prisma.machine.update({ where: { id: itemId }, data: { ...(hourlyCost !== undefined ? { hourlyCost: Number(hourlyCost) } : {}), ...(serialNumber !== undefined ? { serialNumber } : {}), ...(brand !== undefined ? { brand } : {}), ...(model !== undefined ? { model } : {}) } });
  if (kind === 'attachment' && hourlyCost !== undefined) await prisma.attachment.update({ where: { id: itemId }, data: { hourlyCost: Number(hourlyCost) } });
  if (kind === 'employee') await prisma.employee.update({ where: { id: itemId }, data: { ...(hourlyCost !== undefined ? { hourlyCost: Number(hourlyCost) } : {}), ...(pinCode !== undefined ? { pinCode } : {}), ...(hourBankBalance !== undefined ? { hourBankBalance: Number(hourBankBalance) } : {}) } });
  if (kind === 'area') await prisma.courseArea.update({ where: { id: itemId }, data: { ...(surfaceM2 !== undefined ? { surfaceM2: Number(surfaceM2) } : {}), ...(isRobotCovered !== undefined ? { isRobotCovered: Boolean(isRobotCovered) } : {}), ...(siteId !== undefined ? { siteId: siteId || null } : {}) } });
  res.json({ ok: true });
});


adminRouter.patch("/users/:id/security", async (req, res) => {
  const { id } = req.params;
  const { isActive, newPassword } = req.body || {};
  const data: any = {};
  if (typeof isActive === "boolean") data.isActive = isActive;
  if (newPassword && String(newPassword).length >= 8) {
    data.passwordHash = await bcrypt.hash(String(newPassword), 10);
  }
  const updated = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, email: true, fullName: true, globalRole: true, isActive: true },
  });
  res.json({ ok: true, user: updated });
});


adminRouter.delete("/courses/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.$transaction([
    prisma.workLog.deleteMany({ where: { courseId: id } }),
    prisma.workOrder.deleteMany({ where: { courseId: id } }),
    prisma.maintenanceLog.deleteMany({ where: { courseId: id } }),
    prisma.serviceSchedule.deleteMany({ where: { courseId: id } }),
    prisma.partOrderRequest.deleteMany({ where: { courseId: id } }),
    prisma.leaveRequest.deleteMany({ where: { courseId: id } }),
    prisma.weatherDaily.deleteMany({ where: { courseId: id } }),
    prisma.irrigationPlan.deleteMany({ where: { courseId: id } }),
    prisma.irrigationConfig.deleteMany({ where: { courseId: id } }),
    prisma.lookupWorkArea.deleteMany({ where: { courseId: id } }),
    prisma.lookupMachineArea.deleteMany({ where: { courseId: id } }),
    prisma.lookupWorkMachine.deleteMany({ where: { courseId: id } }),
    prisma.lookupWorkAttachment.deleteMany({ where: { courseId: id } }),
    prisma.courseArea.deleteMany({ where: { courseId: id } }),
    prisma.workType.deleteMany({ where: { courseId: id } }),
    prisma.machine.deleteMany({ where: { courseId: id } }),
    prisma.attachment.deleteMany({ where: { courseId: id } }),
    prisma.fuelPrice.deleteMany({ where: { courseId: id } }),
    prisma.product.deleteMany({ where: { courseId: id } }),
    prisma.employee.deleteMany({ where: { courseId: id } }),
    prisma.site.deleteMany({ where: { courseId: id } }),
    prisma.billingRecord.deleteMany({ where: { courseId: id } }),
    prisma.courseMembership.deleteMany({ where: { courseId: id } }),
    prisma.course.delete({ where: { id } }),
  ]);
  res.json({ ok: true });
});
