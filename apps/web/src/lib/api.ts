export type AppRole = 'ADMIN' | 'DIREZIONE' | 'AGRONOMO' | 'SUPERINTENDENT' | 'GREENKEEPER';

export interface CourseItem {
  id: string;
  name: string;
  slug: string;
  country: string;
  licenseStatus: 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'SUSPENDED';
  licenseExpiresAt: string;
  planName: string;
  billingNotes?: string;
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit & { courseId?: string; previewRole?: AppRole | '' } = {}
): Promise<T> {
  const token = localStorage.getItem('cs_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (options.courseId) headers['x-course-id'] = options.courseId;
  if (options.previewRole) headers['x-preview-role'] = options.previewRole;

  const res = await fetch(path, { ...options, headers });
  const data = await res.json();
  if (!res.ok) {
    const err: any = new Error(data.error || 'API_ERROR');
    err.code = data.error;
    err.status = res.status;
    throw err;
  }
  return data;
}
