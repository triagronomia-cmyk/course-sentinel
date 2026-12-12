import React from 'react';
import { useTranslation } from 'react-i18next';

interface FooterProps {
  onNavigate: (p: string) => void;
  isLoggedIn: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, isLoggedIn }) => {
  const { t } = useTranslation();

  return (
    <footer className="bg-[#0B0F19] text-white border-t border-[#B8964A]/25 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="col-span-1 md:col-span-2 space-y-4">
          <img
            src="/logo-completo.png"
            alt="Triagronomia"
            className="h-11 w-auto object-contain brightness-0 invert opacity-85"
          />
          <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
            Sistemi predittivi e gestionali avanzati per la gestione scientifica ed economica del tappeto erboso.
          </p>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 text-[#D4B46A]">
            Suite Triagronomia
          </h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            {!isLoggedIn && (
              <>
                <li>
                  <button onClick={() => onNavigate('home')} className="hover:text-[#D4B46A] transition">
                    {t('nav.company')}
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('product-cs')} className="hover:text-[#D4B46A] transition">
                    Course Sentinel
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('product-ds')} className="hover:text-[#D4B46A] transition">
                    DollarSpot Sentinel
                  </button>
                </li>
                
              </>
            )}
            {isLoggedIn && (
              <li>
                <button onClick={() => onNavigate('workspace')} className="hover:text-[#D4B46A] transition">
                  Area Operativa Circolo
                </button>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 text-[#D4B46A]">
            Legale &amp; Contatti
          </h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li><a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-[#D4B46A] transition">Privacy Policy</a></li>
            <li><a href="#cookie" onClick={(e) => e.preventDefault()} className="hover:text-[#D4B46A] transition">Cookie Policy</a></li>
            <li className="pt-1 text-slate-500 text-xs">info@triagronomia.com</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 border-t border-white/10 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>&copy; {new Date().getFullYear()} Triagronomia. Tutti i diritti riservati.</p>
        <p className="text-slate-600">Turf Science &amp; Club Intelligence</p>
      </div>
    </footer>
  );
};
