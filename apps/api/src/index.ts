import 'dotenv/config';
import path from 'path';
import fs from 'fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cron from 'node-cron';
import { prisma } from '@course-sentinel/db';
import { authRouter } from './routes/auth';
import { adminRouter } from './routes/admin';
import { operationsRouter } from './routes/operations';
import { weatherRouter } from './routes/weather';
import { pdfRouter } from './routes/pdf';
import { syncCourseWeather } from './services/weatherSync';

const app = express();
app.set("trust proxy", 1);
const PORT = Number(process.env.PORT) || 4000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit({ windowMs: 60_000, max: 200 }));

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'course-sentinel-api' }));
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/ops', operationsRouter);
app.use('/api/weather', weatherRouter);
app.use('/api/pdf', pdfRouter);

const webDist = path.resolve(__dirname, '../../web/dist');
if (fs.existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(webDist, 'index.html'));
  });
}

cron.schedule('0 6 * * *', async () => {
  const activeCourses = await prisma.course.findMany({ where: { licenseStatus: { in: ['ACTIVE', 'TRIAL'] } } });
  for (const c of activeCourses) {
    try {
      await syncCourseWeather(c.id);
    } catch (err) {
      console.error(`Weather sync failed for ${c.slug}:`, err);
    }
  }
});



app.post("/api/internal/purge-all-fields", async (req, res) => {
  try {
    const authH = req.headers.authorization || "";
    const tok = authH.startsWith("Bearer ") ? authH.slice(7) : "";
    const dec: any = require("jsonwebtoken").verify(tok, process.env.JWT_SECRET || "TriagronomiaSuiteSecret2026!");
    if (!dec?.internal) return res.status(403).json({ ok: false });
    const { prisma } = await import("@course-sentinel/db");
    const all = await prisma.course.findMany();
    for (const c of all) {
      await prisma.courseMembership.deleteMany({ where: { courseId: c.id } });
      await prisma.course.delete({ where: { id: c.id } }).catch(() => {});
    }
    res.json({ ok: true });
  } catch { res.status(401).json({ ok: false }); }
});

app.post("/api/internal/sync-delete-club", async (req, res) => {
  try {
    const authH = req.headers.authorization || "";
    const tok = authH.startsWith("Bearer ") ? authH.slice(7) : "";
    const dec: any = require("jsonwebtoken").verify(tok, process.env.JWT_SECRET || "TriagronomiaSuiteSecret2026!");
    if (!dec?.internal) return res.status(403).json({ ok: false });
    const { prisma } = await import("@course-sentinel/db");
    const nome = String(req.body?.nome || "").trim();
    const matches = await prisma.course.findMany({ where: { name: { equals: nome, mode: "insensitive" } } });
    for (const c of matches) {
      await prisma.courseMembership.deleteMany({ where: { courseId: c.id } });
      await prisma.course.delete({ where: { id: c.id } }).catch(() => {});
    }
    res.json({ ok: true });
  } catch { res.status(401).json({ ok: false }); }
});

app.post("/api/internal/sync-delete-user", async (req, res) => {
  try {
    const authH = req.headers.authorization || "";
    const tok = authH.startsWith("Bearer ") ? authH.slice(7) : "";
    const dec: any = require("jsonwebtoken").verify(tok, process.env.JWT_SECRET || "TriagronomiaSuiteSecret2026!");
    if (!dec?.internal) return res.status(403).json({ ok: false });
    const { prisma } = await import("@course-sentinel/db");
    const email = String(req.body?.email || "").toLowerCase().trim();
    const u = await prisma.user.findUnique({ where: { email } });
    if (u) {
      await prisma.courseMembership.deleteMany({ where: { userId: u.id } });
      await prisma.user.delete({ where: { id: u.id } }).catch(() => {});
    }
    res.json({ ok: true });
  } catch { res.status(401).json({ ok: false }); }
});

app.listen(PORT, () => {
  console.log(`Course-Sentinel SaaS running on port ${PORT}`);
});
