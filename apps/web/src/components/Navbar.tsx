import React from 'react';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, LogOut, Shield, Eye, KeyRound } from 'lucide-react';
import { apiFetch, AppRole, CourseItem } from '../lib/api';

interface NavbarProps {
  dark: boolean; onToggleDark: () => void; page: string; onNavigate: (p: string) => void;
  user: any | null; courses: Array<{ course: CourseItem; role: AppRole }>; activeCourseId: string;
  onSelectCourse: (id: string) => void; previewRole: AppRole | ''; onSelectPreviewRole: (r: AppRole | '') => void; onLogout: () => void;
}

const FLAGS: Array<{ code: 'it' | 'en' | 'fr'; flag: string; label: string }> = [
  { code: 'it', flag: '🇮🇹', label: 'IT' }, { code: 'en', flag: '🇬🇧', label: 'EN' }, { code: 'fr', flag: '🇫🇷', label: 'FR' },
];

export const Navbar: React.FC<NavbarProps> = ({
  dark, onToggleDark, page, onNavigate, user, courses, activeCourseId, onSelectCourse, previewRole, onSelectPreviewRole, onLogout,
}) => {
  const { t, i18n } = useTranslation();
  const changeLang = (code: 'it' | 'en' | 'fr') => { i18n.changeLanguage(code); localStorage.setItem('tria_lang', code); };

  const handleChangePassword = async () => {
    const currentPassword = window.prompt("Inserisci la password attuale:");
    if (!currentPassword) return;
    const newPassword = window.prompt("Nuova password (minimo 8 caratteri):");
    if (!newPassword) return;
    if (newPassword.length < 8) { window.alert("La nuova password deve avere almeno 8 caratteri."); return; }
    try {
      await apiFetch("/api/auth/change-password", { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) });
      window.alert("Password aggiornata con successo!");
    } catch (e: any) {
      window.alert(e?.message || "Errore cambio password");
    }
  };

  if (user) {
    return (
      <header className="w-full pt-4 pb-2 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <button onClick={() => onNavigate('workspace')} className="shrink-0">
            <img src="/logo-completo.png" alt="Triagronomia" className="h-14 sm:h-16 w-auto object-contain dark:brightness-0 dark:invert" />
          </button>

          <div className="inline-flex flex-wrap items-center gap-2 bg-white/95 dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 rounded-full px-3 py-1.5 shadow-xs">
            {courses.length > 0 && user.globalRole !== 'GREENKEEPER' && (
              <select value={activeCourseId} onChange={(e) => onSelectCourse(e.target.value)} className="bg-transparent text-xs font-bold px-2 py-1 rounded-full focus:outline-none">
                {courses.map(({ course }) => (<option key={course.id} value={course.id}>{course.name}</option>))}
              </select>
            )}
            {user.globalRole === 'ADMIN' && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-700/60">
                <Eye className="w-3.5 h-3.5 text-[#0A4A2C]" />
                <select value={previewRole} onChange={(e) => onSelectPreviewRole(e.target.value as AppRole | '')} className="bg-transparent text-xs font-bold focus:outline-none">
                  <option value="">Admin</option><option value="DIREZIONE">Direzione</option><option value="AGRONOMO">Agronomo</option><option value="SUPERINTENDENT">Superintendent</option><option value="GREENKEEPER">Greenkeeper</option>
                </select>
              </div>
            )}
            {user.globalRole === 'ADMIN' && (
              <button onClick={() => onNavigate(page === 'admin' ? 'workspace' : 'admin')} className="px-3 py-1 rounded-full text-xs font-bold bg-[#B8964A]/20 text-[#8A6D2B] dark:text-[#D4B46A] flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" />{page === 'admin' ? 'Campo' : 'Admin'}
              </button>
            )}

            <button onClick={onToggleDark} className="p-2 rounded-xl bg-emerald-50/90 dark:bg-slate-700/70 hover:bg-emerald-100 transition" aria-label="Theme">
              {dark ? <Sun className="w-4 h-4 text-[#D4B46A]" /> : <Moon className="w-4 h-4 text-amber-500" />}
            </button>

            <button onClick={handleChangePassword} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition" title="Cambia Password">
              <KeyRound className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            </button>

            <button onClick={onLogout} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition" title={t('nav.logout')}>
              <LogOut className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            </button>

            <div className="flex items-center bg-emerald-50/90 dark:bg-slate-700/70 rounded-xl p-0.5">
              {FLAGS.map((f) => (
                <button key={f.code} onClick={() => changeLang(f.code)} className={`px-2 py-1 rounded-lg text-xs font-bold transition ${i18n.language === f.code ? 'bg-[#0A4A2C] text-white shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'}`}>
                  {f.flag} {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 bg-[#0B0F19] text-white border-b border-[#B8964A]/30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => onNavigate('home')} className="flex items-center gap-3 text-left">
          <img src="/logo-completo.png" alt="Triagronomia" className="h-10 w-auto object-contain brightness-0 invert opacity-95" />
          
        </button>
        <nav className="flex items-center gap-5 text-sm">
          <button onClick={() => onNavigate('home')} className={page === 'home' ? 'text-[#D4B46A] font-semibold' : 'text-white/75 hover:text-white'}>{t('nav.company')}</button>
          <button onClick={() => onNavigate('product-cs')} className={page === 'product-cs' ? 'text-[#D4B46A] font-semibold' : 'text-white/75 hover:text-white'}>Course Sentinel</button>
          <button onClick={() => onNavigate('product-ds')} className={page === 'product-ds' ? 'text-[#D4B46A] font-semibold' : 'text-white/75 hover:text-white'}>DollarSpot Sentinel</button>
        </nav>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white/5 rounded-xl p-0.5 border border-white/10">
            {FLAGS.map((f) => (<button key={f.code} onClick={() => changeLang(f.code)} className={`px-2 py-1 rounded-lg text-xs font-medium transition ${i18n.language === f.code ? 'bg-[#0A4A2C] text-white' : 'text-white/70 hover:text-white'}`}>{f.flag} {f.label}</button>))}
          </div>
          <button onClick={onToggleDark} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10" aria-label="Theme">{dark ? <Sun className="w-4 h-4 text-[#D4B46A]" /> : <Moon className="w-4 h-4 text-white/80" />}</button>
        </div>
      </div>
    </header>
  );
};
