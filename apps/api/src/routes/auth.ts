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

  res.json({
    ok: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      globalRole: user.globalRole,
      language: user.language,
    },
  });
});

authRouter.get('/me', requireAuth, async (req: AuthedRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    include: {
      memberships: {
        include: {
          course: {
            select: {
              id: true,
              name: true,
              slug: true,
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
    courses: user.memberships.map((m) => ({ course: m.course, role: m.role })),
  });
});
