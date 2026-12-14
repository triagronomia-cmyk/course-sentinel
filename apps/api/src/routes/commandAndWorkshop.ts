import { Router } from 'express';
import { prisma, WorkOrderStatus, PartOrderStatus, LeaveType, LeaveStatus } from '@course-sentinel/db';
import { calculateWorkLogCost } from '@course-sentinel/core';
import { AuthedRequest, requirePerm } from '../middleware/auth';

export const commandRouter = Router();

async function autoPauseStaleOrders(courseId: string) {
  const activeOrders = await prisma.workOrder.findMany({
    where: { courseId, status: 'IN_PROGRESS', startedAt: { not: null } },
  });
  const now = Date.now();
  for (const ord of activeOrders) {
    if (!ord.startedAt) continue;
    const elapsedMin = Math.floor((now - ord.startedAt.getTime()) / 60000);
    const maxAllowedMin = (ord.estimatedMinutes || 120) + 90;
    const startedDay = ord.startedAt.toISOString().slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    if (elapsedMin > maxAllowedMin || startedDay < today) {
      await prisma.workOrder.update({
        where: { id: ord.id },
        data: {
          status: 'PAUSED',
          autoPaused: true,
          actualMinutes: ord.estimatedMinutes || 120,
        },
      });
    }
  }
}

commandRouter.get('/work-orders', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  await autoPauseStaleOrders(courseId);

  const dateStr = req.query.date ? String(req.query.date) : new Date().toISOString().slice(0, 10);
  const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
  const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);

  const myEmp = await prisma.employee.findFirst({ where: { courseId, userId: req.user!.userId } });
  const isOperatorOnly = req.effectiveRole === 'GREENKEEPER' && myEmp;

  const orders = await prisma.workOrder.findMany({
    where: {
      courseId,
      scheduledDate: { gte: startOfDay, lte: endOfDay },
      ...(isOperatorOnly ? { employeeId: myEmp.id } : {}),
    },
    orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }],
    include: {
      site: { select: { id: true, name: true, clientName: true } },
      employee: { select: { id: true, fullName: true, code: true } },
      area: { select: { id: true, code: true, nameIt: true, nameEn: true, nameFr: true, isRobotCovered: true } },
      workType: { select: { id: true, code: true, nameIt: true, nameEn: true, nameFr: true } },
      machine: { select: { id: true, name: true, brand: true, model: true, serialNumber: true, isAutonomousRobot: true } },
      attachment: { select: { id: true, name: true } },
    },
  });

  res.json({ ok: true, orders, myEmployeeId: myEmp?.id || null });
});

commandRouter.post('/work-orders', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const { siteId, employeeId, areaId, workTypeId, machineId, attachmentId, scheduledDate, priority, estimatedMinutes, notes } = req.body;
  if (!employeeId || !areaId || !workTypeId) {
    return res.status(400).json({ ok: false, error: 'MISSING_FIELDS' });
  }

  const dateObj = scheduledDate ? new Date(`${String(scheduledDate).slice(0, 10)}T08:00:00.000Z`) : new Date();
  const order = await prisma.workOrder.create({
    data: {
      courseId,
      siteId: siteId || null,
      employeeId,
      areaId,
      workTypeId,
      machineId: machineId || null,
      attachmentId: attachmentId || null,
      scheduledDate: dateObj,
      priority: Number(priority) || 2,
      estimatedMinutes: Number(estimatedMinutes) || 120,
      notes: notes || null,
      createdByUserId: req.user!.userId,
    },
  });
  res.json({ ok: true, order });
});

commandRouter.patch('/work-orders/:id/start', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const ord = await prisma.workOrder.findFirst({ where: { id: String(req.params.id), courseId } });
  if (!ord) return res.status(404).json({ ok: false, error: 'NOT_FOUND' });

  await prisma.workOrder.updateMany({
    where: { courseId, employeeId: ord.employeeId, status: 'IN_PROGRESS', id: { not: ord.id } },
    data: { status: 'PAUSED', autoPaused: true },
  });

  const updated = await prisma.workOrder.update({
    where: { id: ord.id },
    data: { status: 'IN_PROGRESS', startedAt: ord.startedAt || new Date(), autoPaused: false },
  });
  res.json({ ok: true, order: updated });
});

commandRouter.patch('/work-orders/:id/complete', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const { confirmedHours, operatorNotes, machineHoursReading } = req.body;
  const ord = await prisma.workOrder.findFirst({
    where: { id: String(req.params.id), courseId },
    include: { employee: true, machine: true, attachment: true },
  });
  if (!ord) return res.status(404).json({ ok: false, error: 'NOT_FOUND' });

  let hoursWorked = Number(confirmedHours);
  if (!hoursWorked || hoursWorked <= 0) {
    if (ord.startedAt) {
      const mins = Math.max(15, Math.round((Date.now() - ord.startedAt.getTime()) / 60000));
      hoursWorked = Math.round((mins / 60) * 10) / 10;
    } else {
      hoursWorked = Math.round(((ord.estimatedMinutes || 60) / 60) * 10) / 10;
    }
  }

  const count = await prisma.workLog.count({ where: { courseId } });
  const costs = calculateWorkLogCost({
    hoursWorked,
    employeeHourlyCost: ord.employee.hourlyCost,
    machineHourlyCost: ord.machine?.hourlyCost || 0,
    attachmentHourlyCost: ord.attachment?.hourlyCost || 0,
    fuelLiters: 0,
    fuelPricePerL: 0,
    productQty: 0,
    productUnitPrice: 0,
  });

  const result = await prisma.$transaction(async (tx) => {
    const log = await tx.workLog.create({
      data: {
        courseId,
        progressiveNo: count + 1,
        performedAt: new Date(),
        employeeId: ord.employeeId,
        areaId: ord.areaId,
        workTypeId: ord.workTypeId,
        machineId: ord.machineId,
        attachmentId: ord.attachmentId,
        hoursWorked,
        notes: [ord.notes, operatorNotes].filter(Boolean).join(' | ') || null,
        ...costs,
        createdByUserId: req.user!.userId,
      },
    });

    const updated = await tx.workOrder.update({
      where: { id: ord.id },
      data: {
        status: 'COMPLETED',
        endedAt: new Date(),
        actualMinutes: Math.round(hoursWorked * 60),
        operatorNotes: operatorNotes || null,
        workLogId: log.id,
      },
    });

    if (ord.machineId && machineHoursReading !== undefined && Number(machineHoursReading) > 0) {
      const agg = await tx.workLog.aggregate({ where: { courseId, machineId: ord.machineId }, _sum: { hoursWorked: true } });
      const totalLogged = agg._sum.hoursWorked || 0;
      const newInitial = Math.max(0, Number(machineHoursReading) - totalLogged);
      await tx.machine.update({ where: { id: ord.machineId }, data: { initialHours: newInitial } });
    }

    return { log, updated };
  });

  res.json({ ok: true, order: result.updated, workLogId: result.log.id });
});

commandRouter.delete('/work-orders/:id', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  await prisma.workOrder.deleteMany({ where: { id: String(req.params.id), courseId: req.activeCourseId! } });
  res.json({ ok: true });
});

commandRouter.get('/service-schedules', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const [schedules, workSums] = await Promise.all([
    prisma.serviceSchedule.findMany({
      where: { courseId, isActive: true },
      include: { machine: { select: { id: true, name: true, brand: true, model: true, serialNumber: true, initialHours: true, isAutonomousRobot: true } } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.workLog.groupBy({ by: ['machineId'], where: { courseId, machineId: { not: null } }, _sum: { hoursWorked: true } }),
  ]);

  const hoursMap = new Map(workSums.map((w) => [w.machineId!, w._sum.hoursWorked || 0]));
  const enriched = schedules.map((s) => {
    const totalHours = Math.round(((s.machine.initialHours || 0) + (hoursMap.get(s.machineId) || 0)) * 10) / 10;
    const base = s.lastPerformedHours > 0 ? s.lastPerformedHours : s.machine.initialHours;
    const sinceLast = Math.round(Math.max(0, totalHours - base) * 10) / 10;
    const remaining = Math.round((s.intervalHours - sinceLast) * 10) / 10;
    return { ...s, totalHours, hoursSinceLast: sinceLast, remainingHours: remaining, isDue: remaining <= 15 };
  });

  res.json({ ok: true, schedules: enriched });
});

commandRouter.post('/service-schedules', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const { machineId, title, intervalHours, lastPerformedHours, standardPartsNotes } = req.body;
  const item = await prisma.serviceSchedule.create({
    data: {
      courseId,
      machineId,
      title,
      intervalHours: Number(intervalHours) || 250,
      lastPerformedHours: Number(lastPerformedHours) || 0,
      standardPartsNotes: standardPartsNotes || null,
    },
  });
  res.json({ ok: true, item });
});

commandRouter.patch('/service-schedules/:id/reset', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const sch = await prisma.serviceSchedule.findFirst({ where: { id: String(req.params.id), courseId }, include: { machine: true } });
  if (!sch) return res.status(404).json({ ok: false });
  const agg = await prisma.workLog.aggregate({ where: { courseId, machineId: sch.machineId }, _sum: { hoursWorked: true } });
  const currentTotal = (sch.machine.initialHours || 0) + (agg._sum.hoursWorked || 0);
  await prisma.serviceSchedule.update({ where: { id: sch.id }, data: { lastPerformedHours: Math.round(currentTotal * 10) / 10 } });
  res.json({ ok: true });
});

commandRouter.get('/part-orders', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const orders = await prisma.partOrderRequest.findMany({
    where: { courseId },
    orderBy: { createdAt: 'desc' },
    include: {
      machine: { select: { id: true, name: true, brand: true, model: true, serialNumber: true } },
      serviceSchedule: { select: { id: true, title: true } },
      items: true,
    },
  });
  res.json({ ok: true, orders });
});

commandRouter.post('/part-orders', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const { machineId, serviceScheduleId, supplierName, urgency, notes, items } = req.body;
  const cleanItems = Array.isArray(items) ? items.filter((i: any) => i.partCode && i.description) : [];
  if (cleanItems.length === 0) return res.status(400).json({ ok: false, error: 'NO_ITEMS' });

  const totalEstimatedEur = cleanItems.reduce((sum: number, i: any) => sum + (Number(i.quantity) || 1) * (Number(i.unitPriceEur) || 0), 0);

  const created = await prisma.partOrderRequest.create({
    data: {
      courseId,
      machineId: machineId || null,
      serviceScheduleId: serviceScheduleId || null,
      supplierName: supplierName || null,
      urgency: urgency || 'NORMALE',
      status: 'PENDING_APPROVAL',
      notes: notes || null,
      totalEstimatedEur: Math.round(totalEstimatedEur * 100) / 100,
      requestedById: req.user!.userId,
      items: {
        create: cleanItems.map((i: any) => ({
          partCode: String(i.partCode).trim(),
          description: String(i.description).trim(),
          quantity: Number(i.quantity) || 1,
          unitPriceEur: Number(i.unitPriceEur) || 0,
        })),
      },
    },
    include: { items: true },
  });
  res.json({ ok: true, order: created });
});

commandRouter.patch('/part-orders/:id/review', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const role = req.effectiveRole!;
  const { status, rejectionReason } = req.body;

  if ((status === 'APPROVED' || status === 'REJECTED') && !['ADMIN', 'DIREZIONE', 'SUPERINTENDENT'].includes(role)) {
    return res.status(403).json({ ok: false, error: 'DIRECTOR_APPROVAL_REQUIRED' });
  }

  const updated = await prisma.partOrderRequest.updateMany({
    where: { id: String(req.params.id), courseId },
    data: {
      status: status as PartOrderStatus,
      ...(status === 'APPROVED' || status === 'REJECTED' ? { approvedById: req.user!.userId, approvedAt: new Date() } : {}),
      ...(rejectionReason !== undefined ? { rejectionReason } : {}),
    },
  });
  res.json({ ok: true, updated });
});

commandRouter.get('/leaves', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const myEmp = await prisma.employee.findFirst({ where: { courseId, userId: req.user!.userId } });
  const isOperatorOnly = req.effectiveRole === 'GREENKEEPER' && myEmp;

  const leaves = await prisma.leaveRequest.findMany({
    where: {
      courseId,
      ...(isOperatorOnly ? { employeeId: myEmp.id } : {}),
    },
    orderBy: { startDate: 'desc' },
    include: { employee: { select: { id: true, fullName: true, code: true, hourBankBalance: true } } },
  });
  res.json({ ok: true, leaves, myEmployee: myEmp || null });
});

commandRouter.post('/leaves', requirePerm('CREATE_WORKLOG'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const { employeeId, type, startDate, endDate, hours, notes } = req.body;
  const myEmp = await prisma.employee.findFirst({ where: { courseId, userId: req.user!.userId } });
  const targetEmpId = employeeId || myEmp?.id;
  if (!targetEmpId || !startDate || !endDate) return res.status(400).json({ ok: false, error: 'MISSING_FIELDS' });

  const created = await prisma.leaveRequest.create({
    data: {
      courseId,
      employeeId: targetEmpId,
      type: (type as LeaveType) || 'FERIE',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      hours: Number(hours) || 8,
      notes: notes || null,
    },
  });
  res.json({ ok: true, leave: created });
});

commandRouter.patch('/leaves/:id/review', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  if (!['ADMIN', 'DIREZIONE', 'SUPERINTENDENT'].includes(req.effectiveRole!)) {
    return res.status(403).json({ ok: false, error: 'FORBIDDEN' });
  }
  const { status } = req.body;
  const leave = await prisma.leaveRequest.findFirst({ where: { id: String(req.params.id), courseId } });
  if (!leave) return res.status(404).json({ ok: false });

  await prisma.$transaction(async (tx) => {
    await tx.leaveRequest.update({
      where: { id: leave.id },
      data: { status: status as LeaveStatus, reviewedById: req.user!.userId, reviewedAt: new Date() },
    });
    if (status === 'APPROVED' && leave.type === 'RECUPERO_ORE' && leave.status !== 'APPROVED') {
      await tx.employee.update({
        where: { id: leave.employeeId },
        data: { hourBankBalance: { decrement: leave.hours } },
      });
    }
  });
  res.json({ ok: true });
});

commandRouter.patch('/employees/:id/hour-bank', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  if (!['ADMIN', 'DIREZIONE', 'SUPERINTENDENT'].includes(req.effectiveRole!)) {
    return res.status(403).json({ ok: false, error: 'FORBIDDEN' });
  }
  const { deltaHours } = req.body;
  const emp = await prisma.employee.update({
    where: { id: String(req.params.id) },
    data: { hourBankBalance: { increment: Number(deltaHours) || 0 } },
  });
  res.json({ ok: true, employee: emp });
});
