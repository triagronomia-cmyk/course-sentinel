import jwt from "jsonwebtoken";
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '@course-sentinel/db';
import { AuthedRequest, requireAuth, signToken } from '../middleware/auth';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ ok: false, error: 'MISSING_CREDENTIALS' });
  }

  const user = await prisma.user.findUnique({
    where: { email: String(email).toLowerCase().trim() },
    include: {
      employee: {
        select: { id: true, courseId: true, fullName: true, code: true, hourBankBalance: true, isActive: true },
      },
    },
  });

  if (!user || !user.isActive) {
    return res.status(401).json({ ok: false, error: 'INVALID_CREDENTIALS' });
  }

  const valid = await bcrypt.compare(String(password), user.passwordHash);
  if (!valid) {
    return res.status(401).json({ ok: false, error: 'INVALID_CREDENTIALS' });
  }

  const token = signToken({
    userId: user.id,
    email: user.email,
    globalRole: user.globalRole,
  });

  res.json({ ok: true, token, user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      globalRole: user.globalRole,
      language: user.language,
    },
    employee: user.employee && user.employee.isActive ? user.employee : null,
  });
});

authRouter.post('/pin-login', async (req, res) => {
  const { courseSlug, pinCode } = req.body || {};
  if (!courseSlug || !pinCode) {
    return res.status(400).json({ ok: false, error: 'MISSING_PIN_OR_COURSE' });
  }

  const course = await prisma.course.findUnique({
    where: { slug: String(courseSlug).trim() },
  });
  if (!course) return res.status(404).json({ ok: false, error: 'COURSE_NOT_FOUND' });

  const emp = await prisma.employee.findFirst({
    where: {
      courseId: course.id,
      pinCode: String(pinCode).trim(),
      isActive: true,
      userId: { not: null },
    },
    include: { user: true },
  });

  if (!emp || !emp.user || !emp.user.isActive) {
    return res.status(401).json({ ok: false, error: 'INVALID_PIN' });
  }

  const token = signToken({
    userId: emp.user.id,
    email: emp.user.email,
    globalRole: emp.user.globalRole,
  });

  res.json({ ok: true, token, user: {
      id: emp.user.id,
      email: emp.user.email,
      fullName: emp.user.fullName,
      globalRole: emp.user.globalRole,
      language: emp.user.language,
    },
    employee: {
      id: emp.id,
      courseId: emp.courseId,
      fullName: emp.fullName,
      code: emp.code,
      hourBankBalance: emp.hourBankBalance,
      isActive: emp.isActive,
    },
  });
});

authRouter.get('/me', requireAuth, async (req: AuthedRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    include: {
      employee: {
        select: { id: true, courseId: true, fullName: true, code: true, hourBankBalance: true, isActive: true },
      },
      memberships: {
        include: {
          course: {
            select: {
              id: true,
              name: true,
              slug: true,
              sectorType: true,
              country: true,
              licenseStatus: true,
              licenseExpiresAt: true,
              planName: true,
              billingNotes: true,
            },
          },
        },
      },
    },
  });

  if (!user) return res.status(404).json({ ok: false, error: 'USER_NOT_FOUND' });

  if (user.globalRole === 'ADMIN') {
    const allCourses = await prisma.course.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        sectorType: true,
        country: true,
        licenseStatus: true,
        licenseExpiresAt: true,
        planName: true,
        billingNotes: true,
      },
    });
    return res.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        globalRole: user.globalRole,
        language: user.language,
      },
      employee: user.employee && user.employee.isActive ? user.employee : null,
      courses: allCourses.map((c) => ({ course: c, role: 'ADMIN' })),
    });
  }

  res.json({
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      globalRole: user.globalRole,
      language: user.language,
    },
    employee: user.employee && user.employee.isActive ? user.employee : null,
    courses: user.memberships.map((m) => ({ course: m.course, role: m.role })),
  });
});


authRouter.post("/change-password", async (req: any, res) => {
  const userId = req.auth?.userId;
  if (!userId) return res.status(401).json({ error: "Non autenticato" });
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: "La nuova password deve avere almeno 8 caratteri" });
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.isActive) return res.status(404).json({ error: "Utente non trovato" });
  const valid = await bcrypt.compare(String(currentPassword), user.passwordHash);
  if (!valid) return res.status(401).json({ error: "Password attuale non corretta" });
  const passwordHash = await bcrypt.hash(String(newPassword), 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  res.json({ ok: true });
});


authRouter.get("/sso", async (req, res) => {
  try {
    const qToken = typeof req.query.sso === "string" ? req.query.sso : "";
    const cookieHeader = req.headers.cookie || "";
    const match = cookieHeader.split(";").map(c => c.trim()).find(c => c.startsWith("triagronomia_pass="));
    const passToken = qToken || (match ? decodeURIComponent(match.split("=")[1]) : "");
    if (!passToken) return res.status(401).json({ ok: false });
    const secret = process.env.JWT_SECRET || "TriagronomiaSuiteSecret2026!";
    const decoded: any = jwt.verify(passToken, secret);
    if (!Array.isArray(decoded.moduli) || !decoded.moduli.includes("course")) {
      return res.status(403).json({ ok: false });
    }
    const email = String(decoded.email).toLowerCase().trim();
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          fullName: decoded.nome || email.split("@")[0],
          passwordHash: await bcrypt.hash(Math.random().toString(36), 10),
        }
      });
    }
    const token = signToken({ userId: user.id, email: user.email, globalRole: user.globalRole });
    res.json({ ok: true, token, moduli: decoded.moduli });
  } catch {
    res.status(401).json({ ok: false });
  }
});
