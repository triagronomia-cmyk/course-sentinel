import { DollarSpotLanding } from '../components/DollarSpotLanding';
import { CompanyHomeLanding } from '../components/CompanyHomeLanding';
import { CourseSentinelLanding } from '../components/CourseSentinelLanding';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Sprout, ShieldCheck, BarChart3, Droplets, ArrowRight, Lock, AlertTriangle,
  ExternalLink, Wrench, ClipboardCheck, Fuel, FileSpreadsheet, Activity
} from 'lucide-react';
import { apiFetch } from '../lib/api';

export const CompanyHomePage: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  return <CompanyHomeLanding onNavigate={onNavigate} />;
  const { t } = useTranslation();
  return (
    <div className="space-y-20 pb-24">
      <section className="relative overflow-hidden bg-[#0B0F19] text-white border-b border-[#B8964A]/30">
        <img
          src="/hero-green.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F19] via-[#0B0F19]/85 to-[#0A4A2C]/50" />
        <div className="relative max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-6">
            <span className="inline-block px-3.5 py-1 text-xs tracking-[0.2em] uppercase font-bold rounded-full bg-[#0A4A2C] text-[#D4B46A] border border-[#B8964A]/40">
              {t('hero.badge')}
            </span>
            <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight">{t('hero.title')}</h1>
            <p className="text-lg text-slate-300 max-w-2xl leading-relaxed">{t('hero.subtitle')}</p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button onClick={() => onNavigate('product-cs')} className="btn-gold text-base px-7 py-3.5 rounded-full">
                {t('hero.ctaCourse')}
              </button>
              <button onClick={() => onNavigate('product-ds')} className="px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 font-semibold transition">
                {t('hero.ctaDollar')}
              </button>
            </div>
          </div>
          <div className="md:col-span-4 flex justify-center">
            <div className="p-8 rounded-3xl bg-[#0B0F19]/70 border border-[#B8964A]/40 backdrop-blur-md text-center space-y-3">
              <img src="/logo-simbolo.png" alt="Triagronomia" className="w-24 h-24 mx-auto object-contain" />
              <div className="font-serif text-lg font-bold text-[#D4B46A] tracking-wider">TRIAGRONOMIA</div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Turf Science &amp; Intelligence</div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 space-y-8">
        <div className="border-l-4 border-[#0A4A2C] pl-4">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B8964A] font-bold">TRIAGRONOMIA</p>
          <h2 className="font-serif text-3xl font-bold">{t('philosophy.title')}</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card-editorial p-7 space-y-3">
            <Sprout className="w-8 h-8 text-[#0A4A2C] dark:text-[#D4B46A]" />
            <h3 className="font-serif text-xl font-bold">{t('philosophy.p1Title')}</h3>
            <p className="text-sm opacity-80 leading-relaxed">{t('philosophy.p1Desc')}</p>
          </div>
          <div className="card-editorial p-7 space-y-3">
            <BarChart3 className="w-8 h-8 text-[#B8964A]" />
            <h3 className="font-serif text-xl font-bold">{t('philosophy.p2Title')}</h3>
            <p className="text-sm opacity-80 leading-relaxed">{t('philosophy.p2Desc')}</p>
          </div>
          <div className="card-editorial p-7 space-y-3">
            <ShieldCheck className="w-8 h-8 text-[#0A4A2C] dark:text-[#D4B46A]" />
            <h3 className="font-serif text-xl font-bold">{t('philosophy.p3Title')}</h3>
            <p className="text-sm opacity-80 leading-relaxed">{t('philosophy.p3Desc')}</p>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 space-y-6">
        <h2 className="font-serif text-3xl font-bold">{t('nav.products')}</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="card-editorial p-8 border-t-4 border-t-[#0A4A2C] flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-bold tracking-widest text-[#0A4A2C] dark:text-[#D4B46A] uppercase">TURF &amp; CLUB ERP</span>
              <h3 className="font-serif text-2xl font-bold">Course Sentinel</h3>
              <p className="text-sm opacity-80 leading-relaxed">{t('products.csDesc')}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={() => onNavigate('product-cs')} className="btn-tria text-sm">{t('hero.ctaCourse')}</button>
              
            </div>
          </div>

          <div className="card-editorial p-8 border-t-4 border-t-[#B8964A] flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-bold tracking-widest text-[#B8964A] uppercase">DISEASE PREDICTION</span>
              <h3 className="font-serif text-2xl font-bold">DollarSpot Sentinel</h3>
              <p className="text-sm opacity-80 leading-relaxed">{t('products.dsDesc')}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={() => onNavigate('product-ds')} className="btn-gold text-sm">{t('hero.ctaDollar')}</button>
              
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export const ProductDetailPage: React.FC<{ product: 'cs' | 'ds'; onNavigate: (p: string) => void }> = ({ product, onNavigate }) => {
  if (product === 'ds') return <DollarSpotLanding />;
  const { t } = useTranslation();
  const isCS = product === 'cs';

  if (isCS) return <CourseSentinelLanding onNavigate={onNavigate} />; if (false) {
    return (
      <div className="pb-20">
        <section className="relative overflow-hidden bg-[#0B0F19]/80 text-white py-24 px-6 border-b border-[#B8964A]/30">
          <img
            src="/hero-green.jpg"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/75 via-[#0B0F19]/50 to-transparent" />
          <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
            <span className="inline-block px-3.5 py-1 text-xs tracking-[0.2em] uppercase font-bold rounded-full bg-[#0A4A2C] text-[#D4B46A] border border-[#B8964A]/40">
              TRIAGRONOMIA • TURF &amp; CLUB ERP
            </span>
            <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight">
              Il tuo campo non si gestisce a intuito.<br />
              <span className="text-[#B8964A] italic">Si governa con i dati.</span>
            </h1>
            <p className="text-lg text-slate-300 font-light max-w-2xl mx-auto leading-relaxed">
              Course Sentinel trasforma ogni ora di lavoro, ogni litro di carburante e ogni millimetro d&apos;acqua in controllo economico e operativo per Superintendent e Direzione.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-3">
              <button onClick={() => onNavigate('login')} className="px-8 py-4 rounded-full bg-[#0A4A2C] hover:bg-[#136B42] text-white font-bold shadow-lg transition flex items-center gap-2">
                {t('products.accessBtn')} <ArrowRight className="w-4 h-4" />
              </button>
              <button onClick={() => onNavigate('home')} className="px-7 py-4 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 font-semibold transition">
                ← Suite Triagronomia
              </button>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-6 py-20 space-y-14">
          <div className="text-center space-y-3">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B8964A] font-bold">CONTROLLO TOTALE</p>
            <h2 className="font-serif text-3xl md:text-5xl font-bold">
              Non è un semplice foglio ore.<br />È la sala regia del circolo.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="card-editorial p-7 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#0A4A2C]/10 dark:bg-[#0A4A2C]/40 flex items-center justify-center">
                <ClipboardCheck className="w-6 h-6 text-[#0A4A2C] dark:text-[#D4B46A]" />
              </div>
              <h3 className="text-xl font-bold">Registro Campo &amp; Walkie-Talkie</h3>
              <p className="text-sm opacity-80 leading-relaxed">
                I greenkeeper registrano i lavori in 10 secondi dal telefono, anche a voce. Le matrici di compatibilità impediscono di associare macchine o prodotti sbagliati alle aree del campo.
              </p>
            </div>

            <div className="card-editorial p-7 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#B8964A]/15 flex items-center justify-center">
                <Wrench className="w-6 h-6 text-[#B8964A]" />
              </div>
              <h3 className="text-xl font-bold">Parco Macchine &amp; Officina</h3>
              <p className="text-sm opacity-80 leading-relaxed">
                Conteggio automatico delle ore macchina, avvisi scadenza tagliandi, registro guasti, fermi tecnici e tracciamento puntuale dei consumi di gasolio, benzina ed elettrico.
              </p>
            </div>

            <div className="card-editorial p-7 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#0A4A2C]/10 dark:bg-[#0A4A2C]/40 flex items-center justify-center">
                <Droplets className="w-6 h-6 text-[#0A4A2C] dark:text-[#D4B46A]" />
              </div>
              <h3 className="text-xl font-bold">Irrigazione Scientifica ET0</h3>
              <p className="text-sm opacity-80 leading-relaxed">
                Calcolo giornaliero dell&apos;evapotraspirazione e del deficit idrico a 7 giorni sulle coordinate del circolo, con tempi e litri consigliati per Green, Tee e Fairway e alert vento.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-[#0B0F19] text-white py-20 px-6 border-y border-[#B8964A]/25">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#B8964A]">PER DIREZIONE &amp; SUPERINTENDENT</span>
              <h2 className="font-serif text-3xl md:text-4xl font-bold leading-tight">
                Sai esattamente quanto costa ogni singola buca o area.
              </h2>
              <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                Manodopera, ammortamento orario dei mezzi, carburante e scarico automatico del magazzino prodotti confluiscono in tempo reale nella Control Room, pronti per l&apos;export PDF mensile.
              </p>
              <button onClick={() => onNavigate('login')} className="btn-gold px-7 py-3.5 rounded-full">
                Entra nella Control Room <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                <Fuel className="w-5 h-5 text-[#B8964A] mb-2" />
                <div className="font-bold text-lg">Costi Reali</div>
                <p className="text-xs text-slate-400">Manodopera, mezzi, carburante e prodotti calcolati al centesimo.</p>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                <FileSpreadsheet className="w-5 h-5 text-[#D4B46A] mb-2" />
                <div className="font-bold text-lg">Report PDF</div>
                <p className="text-xs text-slate-400">Rendiconti periodici e schede manutenzione pronte per il CdA.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <section className="relative overflow-hidden bg-[#0B0F19]/80 text-white py-24 px-6 border-b border-[#B8964A]/30">
        <img
          src="/hero-green.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/75 via-[#0B0F19]/50 to-transparent" />
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <span className="inline-block px-3.5 py-1 text-xs tracking-[0.2em] uppercase font-bold rounded-full bg-[#0A4A2C] text-[#D4B46A] border border-[#B8964A]/40">
            TRIAGRONOMIA • DISEASE PREDICTION
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight">
            Il dollar spot non si cura.<br />
            <span className="text-[#B8964A] italic">Si anticipa.</span>
          </h1>
          <p className="text-lg text-slate-300 font-light max-w-2xl mx-auto leading-relaxed">
            DollarSpot Sentinel è il sistema predittivo che protegge il tuo tappeto erboso, con 48 ore di anticipo rispetto ai sintomi. Sviluppato per i professionisti che non possono permettersi errori.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-3">
            
            <button onClick={() => onNavigate('home')} className="px-7 py-4 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 font-semibold transition">
              ← Suite Triagronomia
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20 space-y-14">
        <div className="text-center space-y-3">
          <h2 className="font-serif text-3xl md:text-5xl font-bold">
            Non è un esperimento.<br />È un vantaggio competitivo.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="card-editorial p-7 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#0A4A2C]/10 dark:bg-[#0A4A2C]/40 flex items-center justify-center">
              <Activity className="w-6 h-6 text-[#0A4A2C] dark:text-[#D4B46A]" />
            </div>
            <h3 className="text-xl font-bold">Si calibra sul tuo campo.</h3>
            <p className="text-sm opacity-80 leading-relaxed">
              Ogni macchia che segnali nel giro mattutino diventa un dato. Il sistema impara le specificità del tuo green. Più lo usi, più diventa preciso.
            </p>
          </div>

          <div className="card-editorial p-7 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#B8964A]/15 flex items-center justify-center">
              <Droplets className="w-6 h-6 text-[#B8964A]" />
            </div>
            <h3 className="text-xl font-bold">Il meteo è iper-locale.</h3>
            <p className="text-sm opacity-80 leading-relaxed">
              Le previsioni regionali non servono. Sentinel elabora i dati meteo esatti della tua latitudine e longitudine. Il microclima del tuo green non ha segreti.
            </p>
          </div>

          <div className="card-editorial p-7 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#0A4A2C]/10 dark:bg-[#0A4A2C]/40 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-[#0A4A2C] dark:text-[#D4B46A]" />
            </div>
            <h3 className="text-xl font-bold">Registro a norma di legge.</h3>
            <p className="text-sm opacity-80 leading-relaxed">
              Il D.Lgs. 150/2012 richiede il registro trattamenti. Sentinel lo genera in PDF, già compilato, con lo storico del semaforo accanto.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export const LoginPage: React.FC<{ onSuccess: (token: string) => void; expiredReason?: boolean; onNavigate?: (p: string) => void }> = ({ onSuccess, expiredReason, onNavigate }) => {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      localStorage.setItem("cs_token", data.token);
      onSuccess(data.token);
    } catch (err: any) {
      setError(err.code || "Credenziali non valide o errore di connessione");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4"
      style={{ background: "linear-gradient(135deg, #0F172A 0%, #064E3B 65%, #14532D 100%)" }}
    >
      <div className="w-full max-w-md p-8 sm:p-9 space-y-6 bg-white rounded-3xl shadow-2xl border border-amber-500/20">
        <div className="flex justify-end gap-1">
          {["it", "en", "fr"].map((lng) => (
            <button key={lng} type="button" onClick={() => (window as any).i18next?.changeLanguage?.(lng)} className="px-2 py-0.5 text-[11px] font-bold uppercase rounded-md bg-slate-100 text-slate-700 hover:bg-emerald-900 hover:text-white transition">
              {lng}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-1">
          {["it", "en", "fr"].map((lng) => (
            <button key={lng} type="button" onClick={() => t && (window as any).i18next?.changeLanguage?.(lng)} className="px-2 py-0.5 text-[11px] font-bold uppercase rounded-md bg-slate-100 text-slate-700 hover:bg-emerald-900 hover:text-white transition">
              {lng}
            </button>
          ))}
        </div>
        {expiredReason && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 flex items-start gap-2.5 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>{t("license.expiredBanner")}</span>
          </div>
        )}

        <div className="flex flex-col items-center text-center">
          <img src="/logo-completo.png" alt="Triagronomia" className="h-24 w-auto mb-4 object-contain" />
          <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest bg-emerald-950 text-amber-400 mb-2.5">
            Course Sentinel
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Area Riservata</h1>
          <p className="text-sm text-slate-500 mt-1">Accedi alla piattaforma gestionale Triagronomia</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cs-email" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Email professionale
            </label>
            <input
              id="cs-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@circolo.it"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/70 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-800 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label htmlFor="cs-password" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Password
            </label>
            <input
              id="cs-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/70 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-800 focus:border-transparent transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-bold text-base shadow-lg shadow-emerald-950/25 transition-all duration-200 disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Accesso in corso..." : "Accedi alla Dashboard →"}
          </button>
        </form>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <button
            type="button"
            onClick={() => (onNavigate ? onNavigate("home") : (window.location.href = "/"))}
            className="font-semibold text-slate-600 hover:text-emerald-900 transition-colors cursor-pointer"
          >
            ← Home Page
          </button>
          <div className="space-x-2">
            <button type="button" onClick={() => onNavigate?.("privacy")} className="hover:underline">Privacy</button>
            <span>·</span>
            <button type="button" onClick={() => onNavigate?.("cookies")} className="hover:underline">Cookie</button>
            <span>·</span>
            <button type="button" onClick={() => onNavigate?.("privacy")} className="hover:underline">Termini</button>
          </div>
        </div>
      </div>
    </div>
  );
};
