import { Router } from 'express';
import { prisma } from '@course-sentinel/db';
import { AuthedRequest, requireAuth, requireCourseContext, requirePerm } from '../middleware/auth';
import { syncCourseWeather } from '../services/weatherSync';

export const weatherRouter = Router();

weatherRouter.use(requireAuth, requireCourseContext('IRRIGATION_WEATHER'), requirePerm('VIEW_IRRIGATION'));

weatherRouter.get('/', async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const [weather, plans, config, areas] = await Promise.all([
    prisma.weatherDaily.findMany({ where: { courseId }, orderBy: { date: 'asc' }, take: 30 }),
    prisma.irrigationPlan.findMany({ where: { courseId }, orderBy: { date: 'asc' }, take: 30 }),
    prisma.irrigationConfig.findUnique({ where: { courseId } }),
    prisma.courseArea.findMany({ where: { courseId, code: { in: ['GREEN', 'TEE', 'FAIRWAY'] } } }),
  ]);
  res.json({ ok: true, weather, plans, config, areas });
});

weatherRouter.post('/sync', requirePerm('CONFIGURE_IRRIGATION'), async (req: AuthedRequest, res) => {
  await syncCourseWeather(req.activeCourseId!);
  res.json({ ok: true });
});

weatherRouter.patch('/config', requirePerm('CONFIGURE_IRRIGATION'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const { sprinklerFlowLh, systemEfficiency, deficitThresholdMm, highWindAlertKmh, surfaces } = req.body;

  await prisma.irrigationConfig.upsert({
    where: { courseId },
    update: {
      sprinklerFlowLh: Number(sprinklerFlowLh),
      systemEfficiency: Number(systemEfficiency),
      deficitThresholdMm: Number(deficitThresholdMm),
      highWindAlertKmh: Number(highWindAlertKmh),
    },
    create: {
      courseId,
      sprinklerFlowLh: Number(sprinklerFlowLh) || 450,
      systemEfficiency: Number(systemEfficiency) || 0.8,
      deficitThresholdMm: Number(deficitThresholdMm) || 1.5,
      highWindAlertKmh: Number(highWindAlertKmh) || 20,
    },
  });

  if (surfaces && typeof surfaces === 'object') {
    for (const [code, m2] of Object.entries(surfaces)) {
      await prisma.courseArea.updateMany({ where: { courseId, code }, data: { surfaceM2: Number(m2) || 0 } });
    }
  }

  await syncCourseWeather(courseId);
  res.json({ ok: true });
});
