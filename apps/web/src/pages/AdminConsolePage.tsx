import React, { useEffect, useState } from 'react';
import { Shield, Plus, CreditCard, ArrowUpRight } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface Props {
  onEnterCourse: (courseId: string) => void;
}

export const AdminConsolePage: React.FC<Props> = ({ onEnterCourse }) => {
  const [courses, setCourses] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [country, setCountry] = useState('IT');
  const [lat, setLat] = useState('45.07');
  const [lon, setLon] = useState('7.68');
  const [expiresAt, setExpiresAt] = useState('2027-12-31');

  const load = async () => {
    const res = await apiFetch('/api/admin/courses');
    setCourses(res.courses || []);
  };

  useEffect(() => {
    load();
  }, []);

  const createCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/courses', {
      method: 'POST',
      body: JSON.stringify({
        name,
        slug,
        country,
        latitude: Number(lat),
        longitude: Number(lon),
        licenseExpiresAt: expiresAt,
      }),
    });
    setName('');
    setSlug('');
    load();
  };

  const registerPayment = async (courseId: string) => {
    const amount = prompt('Importo incassato (€):', '1200');
    const validUntil = prompt('Nuova scadenza licenza (YYYY-MM-DD):', '2027-12-31');
    if (!amount || !validUntil) return;
    await apiFetch(`/api/admin/courses/${courseId}/payments`, {
      method: 'POST',
      body: JSON.stringify({ amountEur: Number(amount), validUntil, method: 'Bonifico' }),
    });
    load();
  };

  const toggleModule = async (course: any, mod: string) => {
    const current = (course.billingNotes || 'OPERATIONS,IRRIGATION_WEATHER,FINANCIAL_CONTROL')
      .split(',')
      .filter(Boolean);
    const next = current.includes(mod) ? current.filter((m: string) => m !== mod) : [...current, mod];
    await apiFetch(`/api/admin/courses/${course.id}/license`, {
      method: 'PATCH',
      body: JSON.stringify({ modules: next }),
    });
    load();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Shield className="w-7 h-7 text-[#b09e3e]" />
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#b09e3e]">TRIAGRONOMIA MASTER</span>
          <h1 className="font-serif text-3xl font-bold">Gestione Circoli, Licenze & Moduli Pagati</h1>
        </div>
      </div>

      <form onSubmit={createCourse} className="card-editorial p-6 grid sm:grid-cols-6 gap-3 items-end">
        <div className="sm:col-span-2">
          <label className="text-xs font-bold opacity-70">Nome Circolo</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Golf Club..." className="w-full px-3 py-2 rounded-lg border border-current/20 bg-transparent text-sm" />
        </div>
        <div>
          <label className="text-xs font-bold opacity-70">Slug URL</label>
          <input required value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="golf-club" className="w-full px-3 py-2 rounded-lg border border-current/20 bg-transparent text-sm" />
        </div>
        <div>
          <label className="text-xs font-bold opacity-70">Paese / Lat / Lon</label>
          <div className="flex gap-1">
            <input value={country} onChange={(e) => setCountry(e.target.value)} className="w-12 px-2 py-2 rounded-lg border border-current/20 bg-transparent text-xs" />
            <input value={lat} onChange={(e) => setLat(e.target.value)} className="w-16 px-2 py-2 rounded-lg border border-current/20 bg-transparent text-xs" />
            <input value={lon} onChange={(e) => setLon(e.target.value)} className="w-16 px-2 py-2 rounded-lg border border-current/20 bg-transparent text-xs" />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold opacity-70">Scadenza</label>
          <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="w-full px-2 py-2 rounded-lg border border-current/20 bg-transparent text-xs" />
        </div>
        <button type="submit" className="btn-tria text-sm py-2">
          <Plus className="w-4 h-4" /> Attiva Campo
        </button>
      </form>

      <div className="grid gap-4">
        {courses.map((c) => {
          const mods = (c.billingNotes || 'OPERATIONS,IRRIGATION_WEATHER,FINANCIAL_CONTROL').split(',');
          return (
            <div key={c.id} className="card-editorial p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-lg font-bold">{c.name}</span>
                  <span className="px-2 py-0.5 text-xs rounded bg-[#11550b] text-white font-bold">{c.licenseStatus}</span>
                  <span className="text-xs opacity-70">Scad: {String(c.licenseExpiresAt).slice(0, 10)}</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['OPERATIONS', 'IRRIGATION_WEATHER', 'FINANCIAL_CONTROL'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleModule(c, m)}
                      className={`px-2 py-0.5 rounded text-xs border ${
                        mods.includes(m)
                          ? 'bg-[#b09e3e]/20 border-[#b09e3e] text-[#b09e3e] font-bold'
                          : 'border-current/15 opacity-50'
                      }`}
                    >
                      {mods.includes(m) ? '✓ ' : '+ '}{m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => registerPayment(c.id)} className="px-3 py-2 rounded-lg border border-current/20 text-xs flex items-center gap-1 hover:border-[#b09e3e]">
                  <CreditCard className="w-3.5 h-3.5 text-[#b09e3e]" /> Registra Pagamento
                </button>
                <button onClick={() => onEnterCourse(c.id)} className="btn-tria text-xs">
                  Entra nel Campo <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
