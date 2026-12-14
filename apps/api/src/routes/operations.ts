import { Router } from 'express';
import { prisma, FuelType } from '@course-sentinel/db';
import {
  calculateWorkLogCost,
  aggregateCostSummary,
  validateWorkCombination,
  hasPermission,
} from '@course-sentinel/core';
import { AuthedRequest, requireAuth, requireCourseContext, requirePerm } from '../middleware/auth';
import { commandRouter } from './commandAndWorkshop';

export const operationsRouter = Router();

operationsRouter.use(requireAuth, requireCourseContext('OPERATIONS'));
operationsRouter.use(commandRouter);

operationsRouter.get('/bootstrap', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const canSeePrices = hasPermission(req.effectiveRole!, 'VIEW_FINANCIAL_COSTS');

  const [courseInfo, sites, myEmployee, areas, workTypes, machines, attachments, employees, products, fuelPrices, wArea, mArea, wMach, wAtt] =
    await Promise.all([
      prisma.course.findUnique({ where: { id: courseId }, select: { id: true, name: true, slug: true, sectorType: true } }),
      prisma.site.findMany({ where: { courseId, isActive: true }, orderBy: { sortOrder: 'asc' } }),
      prisma.employee.findFirst({ where: { courseId, userId: req.user!.userId } }),
      prisma.courseArea.findMany({ where: { courseId }, orderBy: { sortOrder: 'asc' }, include: { site: { select: { id: true, name: true } } } }),
      prisma.workType.findMany({ where: { courseId }, orderBy: { sortOrder: 'asc' } }),
      prisma.machine.findMany({ where: { courseId, isActive: true }, orderBy: { name: 'asc' } }),
      prisma.attachment.findMany({ where: { courseId, isActive: true }, orderBy: { name: 'asc' } }),
      prisma.employee.findMany({ where: { courseId, isActive: true }, orderBy: { fullName: 'asc' } }),
      prisma.product.findMany({ where: { courseId }, orderBy: { name: 'asc' } }),
      prisma.fuelPrice.findMany({ where: { courseId } }),
      prisma.lookupWorkArea.findMany({ where: { courseId } }),
      prisma.lookupMachineArea.findMany({ where: { courseId } }),
      prisma.lookupWorkMachine.findMany({ where: { courseId } }),
      prisma.lookupWorkAttachment.findMany({ where: { courseId } }),
    ]);

  res.json({
    ok: true,
    effectiveRole: req.effectiveRole,
    enabledModules: req.enabledModules,
    sectorType: courseInfo?.sectorType || 'GOLF',
    sites,
    myEmployee,
    areas,
    workTypes,
    machines: machines.map((m) => ({ ...m, hourlyCost: canSeePrices ? m.hourlyCost : undefined })),
    attachments: attachments.map((a) => ({ ...a, hourlyCost: canSeePrices ? a.hourlyCost : undefined })),
    employees: employees.map((e) => ({ ...e, hourlyCost: canSeePrices ? e.hourlyCost : undefined })),
    products: products.map((p) => ({ ...p, unitPrice: canSeePrices ? p.unitPrice : undefined })),
    fuelPrices: canSeePrices ? fuelPrices : [],
    matrices: { workArea: wArea, machineArea: mArea, workMachine: wMach, workAttachment: wAtt },
  });
});

operationsRouter.post('/worklogs', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const { employeeId, areaId, workTypeId, machineId, attachmentId, productId, hoursWorked, fuelType, fuelLiters, productQty, notes, performedAt } = req.body;

  const [wArea, mArea, wMach, wAtt] = await Promise.all([
    prisma.lookupWorkArea.findMany({ where: { courseId } }),
    prisma.lookupMachineArea.findMany({ where: { courseId } }),
    prisma.lookupWorkMachine.findMany({ where: { courseId } }),
    prisma.lookupWorkAttachment.findMany({ where: { courseId } }),
  ]);

  const check = validateWorkCombination(
    { workArea: wArea, machineArea: mArea, workMachine: wMach, workAttachment: wAtt },
    { areaId, workTypeId, machineId, attachmentId }
  );
  if (!check.valid) return res.status(400).json({ ok: false, error: check.reason });

  const [emp, area, workType, machine, attachment, product, fuelPrice, count] = await Promise.all([
    prisma.employee.findUnique({ where: { id: employeeId } }),
    prisma.courseArea.findUnique({ where: { id: areaId } }),
    prisma.workType.findUnique({ where: { id: workTypeId } }),
    machineId ? prisma.machine.findUnique({ where: { id: machineId } }) : null,
    attachmentId ? prisma.attachment.findUnique({ where: { id: attachmentId } }) : null,
    productId ? prisma.product.findUnique({ where: { id: productId } }) : null,
    fuelType && fuelType !== 'NESSUNO'
      ? prisma.fuelPrice.findUnique({ where: { courseId_fuelType: { courseId, fuelType: fuelType as FuelType } } })
      : null,
    prisma.workLog.count({ where: { courseId } }),
  ]);

  if (!emp || !area || !workType) return res.status(400).json({ ok: false, error: 'INVALID_REFERENCES' });

  const costs = calculateWorkLogCost({
    hoursWorked: Number(hoursWorked) || 0,
    employeeHourlyCost: emp.hourlyCost,
    machineHourlyCost: machine?.hourlyCost || 0,
    attachmentHourlyCost: attachment?.hourlyCost || 0,
    fuelLiters: Number(fuelLiters) || 0,
    fuelPricePerL: fuelPrice?.pricePerL || 0,
    productQty: Number(productQty) || 0,
    productUnitPrice: product?.unitPrice || 0,
  });

  const created = await prisma.$transaction(async (tx) => {
    const log = await tx.workLog.create({
      data: {
        courseId,
        progressiveNo: count + 1,
        performedAt: performedAt ? new Date(performedAt) : new Date(),
        employeeId,
        areaId,
        workTypeId,
        machineId: machineId || null,
        attachmentId: attachmentId || null,
        productId: productId || null,
        hoursWorked: Number(hoursWorked) || 0,
        fuelType: (fuelType as FuelType) || 'NESSUNO',
        fuelLiters: Number(fuelLiters) || 0,
        productQty: Number(productQty) || 0,
        notes: notes || null,
        ...costs,
        createdByUserId: req.user!.userId,
      },
    });

    if (product && Number(productQty) > 0) {
      await tx.product.update({
        where: { id: product.id },
        data: { currentStock: { decrement: Number(productQty) } },
      });
    }

    if (area.code === 'OFFICINA' && workType.code === 'MANUTENZIONE' && machine && Number(hoursWorked) > 0) {
      await tx.maintenanceLog.create({
        data: {
          courseId,
          machineId: machine.id,
          workLogId: log.id,
          downtimeHrs: Number(hoursWorked),
          description: notes || 'Manutenzione registrata da campo',
          performedAt: log.performedAt,
        },
      });
    }

    return log;
  });

  res.json({ ok: true, id: created.id, progressiveNo: created.progressiveNo });
});

operationsRouter.get('/worklogs', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const role = req.effectiveRole!;
  const canSeeCosts = hasPermission(role, 'VIEW_FINANCIAL_COSTS');

  const logs = await prisma.workLog.findMany({
    where: {
      courseId,
      ...(role === 'GREENKEEPER' ? { createdByUserId: req.user!.userId } : {}),
    },
    orderBy: { performedAt: 'desc' },
    take: role === 'GREENKEEPER' ? 20 : 200,
    include: {
      employee: { select: { id: true, fullName: true } },
      area: { select: { id: true, code: true, nameIt: true, nameEn: true, nameFr: true } },
      workType: { select: { id: true, code: true, nameIt: true, nameEn: true, nameFr: true } },
      machine: { select: { id: true, name: true } },
      attachment: { select: { id: true, name: true } },
      product: { select: { id: true, name: true, unit: true } },
    },
  });

  const sanitized = logs.map((l) => ({
    ...l,
    laborCostEur: canSeeCosts ? l.laborCostEur : undefined,
    machineCostEur: canSeeCosts ? l.machineCostEur : undefined,
    fuelCostEur: canSeeCosts ? l.fuelCostEur : undefined,
    productCostEur: canSeeCosts ? l.productCostEur : undefined,
    totalCostEur: canSeeCosts ? l.totalCostEur : undefined,
  }));

  res.json({ ok: true, logs: sanitized });
});

operationsRouter.get('/dashboard-summary', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const role = req.effectiveRole!;
  if (role === 'GREENKEEPER') return res.status(403).json({ ok: false, error: 'FORBIDDEN' });

  const canSeeCosts = hasPermission(role, 'VIEW_FINANCIAL_COSTS');

  const [logs, machines, maintenances, products] = await Promise.all([
    prisma.workLog.findMany({ where: { courseId } }),
    prisma.machine.findMany({ where: { courseId, isActive: true } }),
    prisma.maintenanceLog.findMany({ where: { courseId }, orderBy: { performedAt: 'desc' } }),
    prisma.product.findMany({ where: { courseId } }),
  ]);

  const financial = canSeeCosts ? aggregateCostSummary(logs) : null;

  const fleet = machines.map((m) => {
    const worked = logs.filter((l) => l.machineId === m.id).reduce((s, l) => s + l.hoursWorked, 0);
    const downtime = maintenances.filter((mt) => mt.machineId === m.id).reduce((s, mt) => s + mt.downtimeHrs, 0);
    return {
      id: m.id,
      name: m.name,
      fuelType: m.fuelType,
      initialHours: m.initialHours,
      workedHours: Math.round(worked * 10) / 10,
      totalHours: Math.round((m.initialHours + worked) * 10) / 10,
      downtimeHours: Math.round(downtime * 10) / 10,
    };
  });

  const lowStockProducts = products.filter((p) => p.currentStock <= p.minThreshold);

  res.json({
    ok: true,
    financial,
    totalLogs: logs.length,
    totalHours: Math.round(logs.reduce((s, l) => s + l.hoursWorked, 0) * 10) / 10,
    fleet,
    lowStockProducts: lowStockProducts.map((p) => ({
      id: p.id,
      name: p.name,
      currentStock: p.currentStock,
      minThreshold: p.minThreshold,
      unit: p.unit,
    })),
  });
});

operationsRouter.patch('/rates', requirePerm('MANAGE_RATES_PRICES'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const { type, id, price } = req.body;
  const val = Number(price) || 0;

  if (type === 'EMPLOYEE') {
    await prisma.employee.updateMany({ where: { id, courseId }, data: { hourlyCost: val } });
  } else if (type === 'MACHINE') {
    await prisma.machine.updateMany({ where: { id, courseId }, data: { hourlyCost: val } });
  } else if (type === 'PRODUCT') {
    await prisma.product.updateMany({ where: { id, courseId }, data: { unitPrice: val } });
  } else if (type === 'FUEL') {
    await prisma.fuelPrice.upsert({
      where: { courseId_fuelType: { courseId, fuelType: id as FuelType } },
      update: { pricePerL: val },
      create: { courseId, fuelType: id as FuelType, pricePerL: val },
    });
  }

  res.json({ ok: true });
});

operationsRouter.delete('/worklogs/:id', requirePerm('MANAGE_RATES_PRICES'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const log = await prisma.workLog.findFirst({ where: { id: String(req.params.id), courseId } });
  if (!log) return res.status(404).json({ ok: false });
  if (log.productId && log.productQty > 0) {
    await prisma.product.update({ where: { id: log.productId }, data: { currentStock: { increment: log.productQty } } });
  }
  await prisma.workLog.delete({ where: { id: log.id } });
  res.json({ ok: true });
});

operationsRouter.patch('/worklogs/:id/validate', requirePerm('MANAGE_RATES_PRICES'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  await prisma.workLog.updateMany({ where: { id: String(req.params.id), courseId }, data: { validatedById: req.user!.userId } });
  res.json({ ok: true });
});

operationsRouter.get('/maintenance', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const [logs, machines, workSums] = await Promise.all([
    prisma.maintenanceLog.findMany({
      where: { courseId },
      include: { machine: { select: { id: true, name: true, status: true } } },
      orderBy: { performedAt: 'desc' },
      take: 50,
    }),
    prisma.machine.findMany({ where: { courseId, isActive: true }, orderBy: { name: 'asc' } }),
    prisma.workLog.groupBy({ by: ['machineId'], where: { courseId, machineId: { not: null } }, _sum: { hoursWorked: true } }),
  ]);

  const hoursMap = new Map(workSums.map((w) => [w.machineId!, w._sum.hoursWorked || 0]));
  const fleetStatus = machines.map((m) => {
    const worked = hoursMap.get(m.id) || 0;
    const totalHours = Math.round((m.initialHours + worked) * 10) / 10;
    const baseService = m.lastServiceHours > 0 ? m.lastServiceHours : m.initialHours;
    const hoursSinceService = Math.round(Math.max(0, totalHours - baseService) * 10) / 10;
    const remainingToService = Math.round((m.serviceIntervalHrs - hoursSinceService) * 10) / 10;
    return { ...m, totalHours, hoursSinceService, remainingToService };
  });

  res.json({ ok: true, logs, fleetStatus });
});

operationsRouter.post('/maintenance', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const { machineId, category, downtimeHrs, partsCostEur, description, setMachineStatus } = req.body;
  const item = await prisma.maintenanceLog.create({
    data: {
      courseId,
      machineId,
      category: category || 'GUASTO',
      downtimeHrs: Number(downtimeHrs) || 0,
      partsCostEur: Number(partsCostEur) || 0,
      description,
    },
  });

  const updateData: any = {};
  if (setMachineStatus) updateData.status = setMachineStatus;
  if (category === 'TAGLIANDO') {
    const m = await prisma.machine.findUnique({ where: { id: machineId } });
    const agg = await prisma.workLog.aggregate({ where: { courseId, machineId }, _sum: { hoursWorked: true } });
    updateData.lastServiceHours = (m?.initialHours || 0) + (agg._sum.hoursWorked || 0);
  }
  if (Object.keys(updateData).length > 0) {
    await prisma.machine.updateMany({ where: { id: machineId, courseId }, data: updateData });
  }
  res.json({ ok: true, item });
});

operationsRouter.patch('/machines/:id/status', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  const { status, serviceIntervalHrs } = req.body;
  await prisma.machine.updateMany({
    where: { id: String(req.params.id), courseId: req.activeCourseId! },
    data: {
      ...(status ? { status } : {}),
      ...(serviceIntervalHrs !== undefined ? { serviceIntervalHrs: Number(serviceIntervalHrs) } : {}),
    },
  });
  res.json({ ok: true });
});
