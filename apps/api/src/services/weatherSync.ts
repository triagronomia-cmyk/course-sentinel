import { prisma } from '@course-sentinel/db';
import { computeIrrigationSeries } from '@course-sentinel/core';

export async function syncCourseWeather(courseId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { irrigationConfig: true, areas: true },
  });
  if (!course) return;

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${course.latitude}&longitude=${course.longitude}` +
    `&daily=temperature_2m_min,temperature_2m_max,precipitation_sum,wind_speed_10m_max,et0_fao_evapotranspiration,relative_humidity_2m_mean` +
    `&past_days=7&forecast_days=5&timezone=${encodeURIComponent(course.timezone)}`;

  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`Weather API error: ${resp.status}`);
  const data = (await resp.json()) as any;
  const d = data.daily;
  if (!d?.time?.length) return;

  const todayStr = new Date().toISOString().slice(0, 10);
  const rawDays = d.time.map((dateStr: string, idx: number) => ({
    date: dateStr,
    isForecast: dateStr > todayStr,
    tempMinC: Number(d.temperature_2m_min[idx] ?? 0),
    tempMaxC: Number(d.temperature_2m_max[idx] ?? 0),
    rainMm: Number(d.precipitation_sum[idx] ?? 0),
    humidityPct: Number(d.relative_humidity_2m_mean?.[idx] ?? 70),
    windMaxKmh: Number(d.wind_speed_10m_max[idx] ?? 0),
    apiEt0Mm: Number(d.et0_fao_evapotranspiration?.[idx] ?? -1),
  }));

  const cfg = course.irrigationConfig ?? {
    sprinklerFlowLh: 450,
    systemEfficiency: 0.8,
    deficitThresholdMm: 1.5,
    highWindAlertKmh: 20,
  };

  const getSurf = (code: string) => course.areas.find((a) => a.code === code)?.surfaceM2 || 0;

  const plans = computeIrrigationSeries(rawDays, course.latitude, {
    sprinklerFlowLh: cfg.sprinklerFlowLh,
    systemEfficiency: cfg.systemEfficiency,
    deficitThresholdMm: cfg.deficitThresholdMm,
    highWindAlertKmh: cfg.highWindAlertKmh,
    greenSurfaceM2: getSurf('GREEN') || 1200,
    teeSurfaceM2: getSurf('TEE') || 600,
    fairwaySurfaceM2: getSurf('FAIRWAY') || 8500,
  });

  for (let i = 0; i < rawDays.length; i++) {
    const r = rawDays[i];
    const p = plans[i];
    const dt = new Date(`${r.date}T00:00:00.000Z`);

    await prisma.weatherDaily.upsert({
      where: { courseId_date: { courseId, date: dt } },
      update: {
        isForecast: r.isForecast,
        tempMinC: r.tempMinC,
        tempMaxC: r.tempMaxC,
        rainMm: r.rainMm,
        humidityPct: r.humidityPct,
        windMaxKmh: r.windMaxKmh,
        et0Mm: p.et0Mm,
        deficit7dMm: p.deficit7dMm,
      },
      create: {
        courseId,
        date: dt,
        isForecast: r.isForecast,
        tempMinC: r.tempMinC,
        tempMaxC: r.tempMaxC,
        rainMm: r.rainMm,
        humidityPct: r.humidityPct,
        windMaxKmh: r.windMaxKmh,
        et0Mm: p.et0Mm,
        deficit7dMm: p.deficit7dMm,
      },
    });

    await prisma.irrigationPlan.upsert({
      where: { courseId_date: { courseId, date: dt } },
      update: {
        deficitMm: p.deficit7dMm,
        shouldIrrigate: p.shouldIrrigate,
        greenHours: p.greenHours,
        greenLiters: p.greenLiters,
        teeHours: p.teeHours,
        teeLiters: p.teeLiters,
        fairwayHours: p.fairwayHours,
        fairwayLiters: p.fairwayLiters,
        totalLiters: p.totalLiters,
        alertNote: p.alertNote,
      },
      create: {
        courseId,
        date: dt,
        deficitMm: p.deficit7dMm,
        shouldIrrigate: p.shouldIrrigate,
        greenHours: p.greenHours,
        greenLiters: p.greenLiters,
        teeHours: p.teeHours,
        teeLiters: p.teeLiters,
        fairwayHours: p.fairwayHours,
        fairwayLiters: p.fairwayLiters,
        totalLiters: p.totalLiters,
        alertNote: p.alertNote,
      },
    });
  }
}
