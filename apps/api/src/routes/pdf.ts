import { Router } from 'express';
import PDFDocument from 'pdfkit';
import { prisma } from '@course-sentinel/db';
import { aggregateCostSummary, hasPermission } from '@course-sentinel/core';
import { AuthedRequest, requireAuth, requireCourseContext } from '../middleware/auth';

export const pdfRouter = Router();

pdfRouter.get('/summary', requireAuth, requireCourseContext('OPERATIONS'), async (req: AuthedRequest, res) => {
  const courseId = req.activeCourseId!;
  const canSeeCosts = hasPermission(req.effectiveRole!, 'VIEW_FINANCIAL_COSTS');

  const [course, logs] = await Promise.all([
    prisma.course.findUnique({ where: { id: courseId } }),
    prisma.workLog.findMany({
      where: { courseId },
      orderBy: { performedAt: 'desc' },
      take: 50,
      include: { employee: true, area: true, workType: true, machine: true },
    }),
  ]);

  if (!course) return res.status(404).json({ ok: false, error: 'COURSE_NOT_FOUND' });

  const doc = new PDFDocument({ margin: 42, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="Course-Sentinel-${course.slug}.pdf"`);
  doc.pipe(res);

  doc.rect(0, 0, 595, 76).fill('#0b0f0d');
  doc.fillColor('#b09e3e').fontSize(10).text('TRIAGRONOMIA  |  COURSE-SENTINEL', 42, 22);
  doc.fillColor('#ffffff').fontSize(18).text(course.name, 42, 38);

  doc.fillColor('#0b0f0d').fontSize(11).text(`Report Operativo — Generato il ${new Date().toLocaleDateString('it-IT')}`, 42, 95);
  doc.moveTo(42, 114).lineTo(553, 114).strokeColor('#11550b').lineWidth(1.5).stroke();

  let y = 128;
  if (canSeeCosts) {
    const fin = aggregateCostSummary(logs);
    doc.fillColor('#11550b').fontSize(13).text('Riepilogo Economico', 42, y);
    y += 20;
    doc.fillColor('#0b0f0d').fontSize(10);
    doc.text(`Manodopera: € ${fin.totalLaborEur.toFixed(2)}   |   Macchinari: € ${fin.totalMachinesEur.toFixed(2)}`, 42, y);
    y += 16;
    doc.text(`Carburanti: € ${fin.totalFuelEur.toFixed(2)}   |   Prodotti: € ${fin.totalProductsEur.toFixed(2)}`, 42, y);
    y += 18;
    doc.fillColor('#11550b').fontSize(11).text(`TOTALE GENERALE: € ${fin.grandTotalEur.toFixed(2)} (${fin.totalHoursWorked} h)`, 42, y);
    y += 28;
  }

  doc.fillColor('#11550b').fontSize(13).text('Ultimi Interventi Registrati', 42, y);
  y += 20;
  doc.fillColor('#0b0f0d').fontSize(9);

  for (const l of logs.slice(0, 28)) {
    if (y > 760) { doc.addPage(); y = 42; }
    const dt = new Date(l.performedAt).toLocaleDateString('it-IT');
    const costTxt = canSeeCosts ? ` — € ${l.totalCostEur.toFixed(2)}` : '';
    doc.text(`#${l.progressiveNo}  ${dt}  |  ${l.area.nameIt} — ${l.workType.nameIt}  |  ${l.employee.fullName} (${l.hoursWorked}h)${costTxt}`, 42, y);
    y += 15;
  }

  doc.end();
});
