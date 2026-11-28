import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '@course-sentinel/db';
import { AppRole, Permission, hasPermission } from '@course-sentinel/core';

export interface AuthPayload {
  userId: string;
  email: string;
  globalRole: AppRole;
}

export interface AuthedRequest extends Request {
  user?: AuthPayload;
  activeCourseId?: string;
  effectiveRole?: AppRole;
  enabledModules?: string[];
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: 'UNAUTHORIZED' });
  }
  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET) as AuthPayload;
    next();
  } catch {
    return res.status(401).json({ ok: false, error: 'INVALID_TOKEN' });
  }
}

export function requireCourseContext(requiredModule?: string) {
  return async (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ ok: false, error: 'UNAUTHORIZED' });

    const courseId = String(req.headers['x-course-id'] || req.query.courseId || '');
    if (!courseId) return res.status(400).json({ ok: false, error: 'MISSING_COURSE_ID' });

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return res.status(404).json({ ok: false, error: 'COURSE_NOT_FOUND' });

    if (req.user.globalRole === 'ADMIN') {
      const previewRole = req.headers['x-preview-role'] as AppRole | undefined;
      req.activeCourseId = course.id;
      req.effectiveRole = previewRole || 'ADMIN';
      req.enabledModules = ['OPERATIONS', 'IRRIGATION_WEATHER', 'FINANCIAL_CONTROL'];
      return next();
    }

    const isExpired = course.licenseStatus === 'SUSPENDED' || new Date(course.licenseExpiresAt) < new Date();
    if (isExpired) {
      return res.status(403).json({ ok: false, error: 'LICENSE_EXPIRED', expiresAt: course.licenseExpiresAt });
    }

    const membership = await prisma.courseMembership.findUnique({
      where: { userId_courseId: { userId: req.user.userId, courseId: course.id } },
    });
    if (!membership) return res.status(403).json({ ok: false, error: 'FORBIDDEN_COURSE' });

    const modules = (course.billingNotes || 'OPERATIONS,IRRIGATION_WEATHER,FINANCIAL_CONTROL').split(',');
    if (requiredModule && !modules.includes(requiredModule)) {
      return res.status(403).json({ ok: false, error: 'MODULE_NOT_IN_PLAN', module: requiredModule });
    }

    req.activeCourseId = course.id;
    req.effectiveRole = membership.role as AppRole;
    req.enabledModules = modules;
    next();
  };
}

export function requirePerm(permission: Permission) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.effectiveRole || !hasPermission(req.effectiveRole, permission)) {
      return res.status(403).json({ ok: false, error: 'FORBIDDEN_PERMISSION', permission });
    }
    next();
  };
}
