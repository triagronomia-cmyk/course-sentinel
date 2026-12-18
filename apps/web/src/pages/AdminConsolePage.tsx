import React, { useEffect, useState } from 'react';
import { Shield, Plus, ArrowUpRight, Settings, Building2, LayoutGrid, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { CourseSetupPanel } from '../components/CourseSetupPanel';

export const AdminConsolePage: React.FC<{ onEnterCourse: (courseId: string) => void }> = ({ onEnterCourse }) => {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'new'>('overview');
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [country, setCountry] = useState('IT');
  const [lat, setLat] = useState('45.07');
  const [lon, setLon] = useState('7.68');

  const load = async () => {
    try {
      const res = await apiFetch('/api/admin/courses');
      if (Array.isArray(res.courses) && res.courses.length) { setCourses(res.courses); return; }
    } catch {}
    try {
      const me = await apiFetch('/api/auth/me');
      setCourses((me.courses || []).map((x: any) => x.course));
    } catch {}
  };
  useEffect(() => { load(); }, []);

  const createCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/admin/courses', {
      method: 'POST',
      body: JSON.stringify({ name, slug, country, latitude: Number(lat), longitude: Number(lon), licenseExpiresAt: '2099-12-31' }),
    });
    setName(''); setSlug('');
    if (res.course?.id) setSelectedCourseId(res.course.id);
    setActiveTab('overview');
    load();
  };

  const deleteCourse = async (c: any) => {
    if (!confirm(`Eliminare definitivamente il campo "${c.name}" e tutti i suoi dati?`)) return;
    await apiFetch(`/api/admin/courses/${c.id}`, { method: 'DELETE' });
    await load();
  };

  useEffect(() => {
    if (!courses.length) return;
    const portalBase = window.location.origin.replace('course.', 'www.');
    fetch(`${portalBase}/api/admin/clubs/import-existing`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courses: courses.map(c => ({
          nome: c.name,
          slug: c.slug,
          settore: c.sectorType || 'GOLF',
          lat: c.latitude || 45.07,
          lon: c.longitude || 7.68,
        }))
      })
    }).catch(() => {});
  }, [courses]);

  const toggleModule = async (course: any, mod: string) => {
    const cur = (course.billingNotes || 'OPERATIONS,IRRIGATION_WEATHER,FINANCIAL_CONTROL').split(',').filter(Boolean);
    const next = cur.includes(mod) ? cur.filter((m: string) => m !== mod) : [...cur, mod];
    await apiFetch(`/api/admin/courses/${course.id}/license`, { method: 'PATCH', body: JSON.stringify({ modules: next }) });
    load();
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 items-start">
      {/* Sidebar identica ad AdminLayout di DollarSpot Sentinel */}
      <aside className="w-full md:w-60 bg-white/95 dark:bg-[#111827]/95 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm shrink-0 overflow-hidden">
        <div className="p-5 border-b border-slate-200/80 dark:border-white/10 flex flex-col items-center text-center">
          <img src="/logo-completo.png" alt="Triagronomia" className="h-20 w-auto object-contain mb-2 dark:brightness-0 dark:invert" />
          <span className="text-sm font-black leading-tight text-[#0A4A2C] dark:text-emerald-400 uppercase tracking-wider">
            PANNELLO DI<br />CONTROLLO
          </span>
          <span className="inline-block mb-1.5 px-2.5 py-0.5 text-[10px] font-black tracking-widest uppercase rounded-full bg-[#0A4A2C] text-[#D4AF37]">CourseSentinel</span>
        </div>

        <nav className="p-2.5 flex md:block gap-1.5 overflow-x-auto md:space-y-1">
          <button
            onClick={() => { setActiveTab('overview'); setSelectedCourseId(null); }}
            className={`w-full text-left whitespace-nowrap flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === 'overview' && !selectedCourseId ? 'bg-[#0A4A2C] text-white font-semibold shadow-xs' : 'hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <LayoutGrid className="w-4 h-4" /> Panoramica Circoli
          </button>
          <button
            onClick={() => { setActiveTab('new'); setSelectedCourseId(null); }}
            className={`w-full text-left whitespace-nowrap flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
              activeTab === 'new' ? 'bg-[#0A4A2C] text-white font-semibold shadow-xs' : 'hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <Plus className="w-4 h-4" /> Nuovo Circolo
          </button>
          {courses.map((c) => (
            <button
              key={c.id}
              onClick={() => { setSelectedCourseId(c.id); setActiveTab('overview'); }}
              className={`w-full text-left whitespace-nowrap flex items-center gap-2 px-3 py-2 text-xs rounded-lg transition-colors ${
                selectedCourseId === c.id ? 'bg-[#0A4A2C] text-white font-semibold shadow-xs' : 'opacity-80 hover:opacity-100 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{c.name}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Area Principale */}
      <div className="flex-1 min-w-0 space-y-6 w-full">
        {activeTab === 'new' && (
          <form onSubmit={createCourse} className="card-editorial p-6 space-y-4">
            <h2 className="font-display text-xl font-extrabold flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#B8964A]" /> Attiva Nuovo Circolo
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div><label className="font-bold opacity-70">Nome Circolo</label><input required value={name} onChange={e => setName(e.target.value)} placeholder="Golf Club..." className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent mt-1" /></div>
              <div><label className="font-bold opacity-70">Slug URL</label><input required value={slug} onChange={e => setSlug(e.target.value)} placeholder="golf-club" className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent mt-1" /></div>
              <div><label className="font-bold opacity-70">Paese</label><input value={country} onChange={e => setCountry(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent mt-1" /></div>
              <div><label className="font-bold opacity-70">Latitudine</label><input value={lat} onChange={e => setLat(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent mt-1" /></div>
              <div><label className="font-bold opacity-70">Longitudine</label><input value={lon} onChange={e => setLon(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent mt-1" /></div>
            </div>
            <button type="submit" className="btn-tria text-xs py-2.5 px-5"><Plus className="w-4 h-4" /> Crea Circolo</button>
          </form>
        )}

        {selectedCourseId && (
          <CourseSetupPanel courseId={selectedCourseId} onClose={() => { setSelectedCourseId(null); load(); }} />
        )}

        {activeTab === 'overview' && !selectedCourseId && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-extrabold tracking-tight">Panoramica Circoli</h1>
              <p className="text-xs opacity-70">Gestisci i circoli, i moduli attivi e accedi ai campi.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {courses.map(c => {
                const mods = (c.billingNotes || 'OPERATIONS,IRRIGATION_WEATHER,FINANCIAL_CONTROL').split(',');
                return (
                  <div key={c.id} className="card-editorial p-5 border-l-4 border-l-[#0A4A2C] space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="font-display text-lg font-extrabold">{c.name}</h3>
                        <p className="text-xs opacity-70">{c.slug} • {c._count?.areas || 0} aree • {c._count?.machines || 0} mezzi • {c._count?.memberships || 0} utenti</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['OPERATIONS', 'IRRIGATION_WEATHER', 'FINANCIAL_CONTROL'].map(m => (
                        <button key={m} onClick={() => toggleModule(c, m)} className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${mods.includes(m) ? 'bg-[#0A4A2C] text-white border-[#0A4A2C]' : 'opacity-50'}`}>{m}</button>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/70 dark:border-white/10 text-xs">
                      <button onClick={() => setSelectedCourseId(c.id)} className="btn-tria px-3 py-1.5 flex items-center gap-1"><Settings className="w-3.5 h-3.5" /> Configura</button>
                      <button onClick={() => deleteCourse(c)} className="px-3 py-1.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 flex items-center gap-1 font-bold"><Trash2 className="w-3.5 h-3.5" /> Elimina</button>
                      <button onClick={() => onEnterCourse(c.id)} className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/15 flex items-center gap-1 ml-auto font-bold">Apri Campo <ArrowUpRight className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
