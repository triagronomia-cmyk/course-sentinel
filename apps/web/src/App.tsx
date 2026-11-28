import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Navbar } from './components/Navbar';
import { CompanyHomePage, ProductDetailPage, LoginPage } from './pages/PublicPages';
import { FieldEntryPage } from './pages/FieldEntryPage';
import { ControlRoomPage } from './pages/ControlRoomPage';
import { AdminConsolePage } from './pages/AdminConsolePage';
import { AppRole, CourseItem, apiFetch } from './lib/api';

export function App() {
  const { t } = useTranslation();
  const [dark, setDark] = useState(() => localStorage.getItem('tria_theme') === 'dark');
  const [page, setPage] = useState('home');
  const [user, setUser] = useState<any | null>(null);
  const [courses, setCourses] = useState<Array<{ course: CourseItem; role: AppRole }>>([]);
  const [activeCourseId, setActiveCourseId] = useState('');
  const [previewRole, setPreviewRole] = useState<AppRole | ''>('');
  const [expiredReason, setExpiredReason] = useState(false);

  const [tab, setTab] = useState<'field' | 'control'>('control');
  const [bootstrap, setBootstrap] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [weatherData, setWeatherData] = useState<any>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('tria_theme', dark ? 'dark' : 'light');
  }, [dark]);

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem('cs_token');
    if (!token) return;
    try {
      const me = await apiFetch('/api/auth/me');
      setUser(me.user);
      setCourses(me.courses || []);
      if (me.courses?.length > 0) {
        setActiveCourseId((prev) => prev || me.courses[0].course.id);
      }
      setPage(me.user.globalRole === 'ADMIN' ? 'admin' : 'workspace');
    } catch {
      localStorage.removeItem('cs_token');
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const currentMembership = courses.find((c) => c.course.id === activeCourseId);
  const effectiveRole: AppRole =
    user?.globalRole === 'ADMIN'
      ? previewRole || 'ADMIN'
      : currentMembership?.role || 'GREENKEEPER';

  useEffect(() => {
    setTab(effectiveRole === 'GREENKEEPER' ? 'field' : 'control');
  }, [effectiveRole]);

  const loadWorkspaceData = useCallback(async () => {
    if (!user || !activeCourseId || page !== 'workspace') return;
    setExpiredReason(false);
    try {
      const [boot, workLogs] = await Promise.all([
        apiFetch('/api/ops/bootstrap', { courseId: activeCourseId, previewRole }),
        apiFetch('/api/ops/worklogs', { courseId: activeCourseId, previewRole }),
      ]);
      setBootstrap(boot);
      setLogs(workLogs.logs || []);

      if (effectiveRole !== 'GREENKEEPER') {
        const sum = await apiFetch('/api/ops/dashboard-summary', { courseId: activeCourseId, previewRole });
        setSummary(sum);
        try {
          const w = await apiFetch('/api/weather', { courseId: activeCourseId, previewRole });
          setWeatherData(w);
        } catch {
          setWeatherData(null);
        }
      } else {
        setSummary(null);
        setWeatherData(null);
      }
    } catch (err: any) {
      if (err.code === 'LICENSE_EXPIRED') {
        setExpiredReason(true);
        setUser(null);
        localStorage.removeItem('cs_token');
        setPage('login');
      }
    }
  }, [user, activeCourseId, page, previewRole, effectiveRole]);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleLogout = () => {
    localStorage.removeItem('cs_token');
    setUser(null);
    setCourses([]);
    setActiveCourseId('');
    setPreviewRole('');
    setPage('home');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        dark={dark}
        onToggleDark={() => setDark(!dark)}
        page={page}
        onNavigate={setPage}
        user={user}
        courses={courses}
        activeCourseId={activeCourseId}
        onSelectCourse={(id) => {
          setActiveCourseId(id);
          if (page === 'admin') setPage('workspace');
        }}
        previewRole={previewRole}
        onSelectPreviewRole={setPreviewRole}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {!user && page === 'home' && <CompanyHomePage onNavigate={setPage} />}
        {!user && page === 'product-cs' && <ProductDetailPage product="cs" onNavigate={setPage} />}
        {!user && page === 'product-ds' && <ProductDetailPage product="ds" onNavigate={setPage} />}
        {!user && page === 'login' && <LoginPage onSuccess={loadSession} expiredReason={expiredReason} />}

        {user && page === 'admin' && (
          <div className="max-w-7xl mx-auto px-4 py-8">
            <AdminConsolePage
              onEnterCourse={(id) => {
                setActiveCourseId(id);
                setPage('workspace');
              }}
            />
          </div>
        )}

        {user && page === 'workspace' && (
          <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
            {effectiveRole !== 'GREENKEEPER' && (
              <div className="flex gap-2 border-b border-current/10 pb-3">
                <button
                  onClick={() => setTab('control')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold ${
                    tab === 'control' ? 'bg-[#11550b] text-white' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {t('app.dashboard')}
                </button>
                <button
                  onClick={() => setTab('field')}
                  className={`px-4 py-2 rounded-lg text-sm font-bold ${
                    tab === 'field' ? 'bg-[#11550b] text-white' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {t('app.fieldEntry')}
                </button>
              </div>
            )}

            {tab === 'field' ? (
              <FieldEntryPage
                courseId={activeCourseId}
                previewRole={previewRole}
                bootstrap={bootstrap}
                logs={logs}
                onSaved={loadWorkspaceData}
              />
            ) : (
              <ControlRoomPage
                courseId={activeCourseId}
                effectiveRole={effectiveRole}
                previewRole={previewRole}
                summary={summary}
                bootstrap={bootstrap}
                weatherData={weatherData}
                onRefresh={loadWorkspaceData}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
