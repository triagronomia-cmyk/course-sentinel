import React from 'react';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, LogOut, Shield, Eye } from 'lucide-react';
import { AppRole, CourseItem } from '../lib/api';

interface NavbarProps {
  dark: boolean;
  onToggleDark: () => void;
  page: string;
  onNavigate: (p: string) => void;
  user: any | null;
  courses: Array<{ course: CourseItem; role: AppRole }>;
  activeCourseId: string;
  onSelectCourse: (id: string) => void;
  previewRole: AppRole | '';
  onSelectPreviewRole: (r: AppRole | '') => void;
  onLogout: () => void;
}

const FLAGS: Array<{ code: 'it' | 'en' | 'fr'; flag: string; label: string }> = [
  { code: 'it', flag: '🇮🇹', label: 'IT' },
  { code: 'en', flag: '🇬🇧', label: 'EN' },
  { code: 'fr', flag: '🇫🇷', label: 'FR' },
];

export const Navbar: React.FC<NavbarProps> = ({
  dark,
  onToggleDark,
  page,
  onNavigate,
  user,
  courses,
  activeCourseId,
  onSelectCourse,
  previewRole,
  onSelectPreviewRole,
  onLogout,
}) => {
  const { t, i18n } = useTranslation();

  const changeLang = (code: 'it' | 'en' | 'fr') => {
    i18n.changeLanguage(code);
    localStorage.setItem('tria_lang', code);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0b0f0d] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => onNavigate('home')} className="flex items-center gap-3 text-left">
          <div className="w-9 h-9 rounded-lg bg-[#11550b] border border-[#b09e3e]/60 flex items-center justify-center font-serif font-bold text-[#b09e3e]">
            T
          </div>
          <div>
            <div className="font-serif tracking-widest text-sm font-bold text-[#b09e3e]">
              {t('brand')}
            </div>
            <div className="text-xs text-white/75 font-medium">COURSE-SENTINEL</div>
          </div>
        </button>

        {!user ? (
          <nav className="flex items-center gap-5 text-sm">
            <button onClick={() => onNavigate('home')} className={page === 'home' ? 'text-[#b09e3e] font-semibold' : 'text-white/80 hover:text-white'}>
              {t('nav.company')}
            </button>
            <button onClick={() => onNavigate('product-cs')} className={page === 'product-cs' ? 'text-[#b09e3e] font-semibold' : 'text-white/80 hover:text-white'}>
              Course-Sentinel
            </button>
            <button onClick={() => onNavigate('product-ds')} className={page === 'product-ds' ? 'text-[#b09e3e] font-semibold' : 'text-white/80 hover:text-white'}>
              DollarSpot Sentinel
            </button>
          </nav>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {courses.length > 0 && (
              <select
                value={activeCourseId}
                onChange={(e) => onSelectCourse(e.target.value)}
                className="bg-[#161d19] border border-[#b09e3e]/40 text-white text-xs rounded-lg px-2.5 py-1.5"
              >
                {courses.map(({ course }) => (
                  <option key={course.id} value={course.id}>
                    {course.name} ({course.country})
                  </option>
                ))}
              </select>
            )}

            {user.globalRole === 'ADMIN' && (
              <div className="flex items-center gap-1 bg-[#161d19] border border-[#b09e3e]/40 rounded-lg px-2 py-1">
                <Eye className="w-3.5 h-3.5 text-[#b09e3e]" />
                <select
                  value={previewRole}
                  onChange={(e) => onSelectPreviewRole(e.target.value as AppRole | '')}
                  className="bg-transparent text-xs text-[#b09e3e] focus:outline-none"
                >
                  <option value="">Admin (Full)</option>
                  <option value="DIREZIONE">Preview: Direzione</option>
                  <option value="AGRONOMO">Preview: Agronomo</option>
                  <option value="SUPERINTENDENT">Preview: Superintendent</option>
                  <option value="GREENKEEPER">Preview: Greenkeeper</option>
                </select>
              </div>
            )}

            {user.globalRole === 'ADMIN' && (
              <button
                onClick={() => onNavigate(page === 'admin' ? 'workspace' : 'admin')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#b09e3e] text-[#0b0f0d] flex items-center gap-1"
              >
                <Shield className="w-3.5 h-3.5" />
                {page === 'admin' ? 'Workspace' : 'Admin SaaS'}
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white/5 rounded-lg p-0.5 border border-white/10">
            {FLAGS.map((f) => (
              <button
                key={f.code}
                onClick={() => changeLang(f.code)}
                className={`px-2 py-1 rounded text-xs font-medium transition ${
                  i18n.language === f.code ? 'bg-[#11550b] text-white' : 'text-white/70 hover:text-white'
                }`}
              >
                {f.flag} {f.label}
              </button>
            ))}
          </div>

          <button
            onClick={onToggleDark}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10"
            aria-label="Theme"
          >
            {dark ? <Sun className="w-4 h-4 text-[#b09e3e]" /> : <Moon className="w-4 h-4" />}
          </button>

          {!user ? (
            <button onClick={() => onNavigate('login')} className="btn-tria text-xs py-2">
              {t('nav.login')}
            </button>
          ) : (
            <button onClick={onLogout} className="p-2 rounded-lg bg-white/5 hover:bg-red-900/50 border border-white/10" title={t('nav.logout')}>
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
