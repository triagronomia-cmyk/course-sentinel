import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sprout, ShieldCheck, BarChart3, Droplets, ArrowRight, Lock, AlertTriangle } from 'lucide-react';
import { apiFetch } from '../lib/api';

export const CompanyHomePage: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-16 pb-20">
      <section className="bg-[#0b0f0d] text-white border-b border-[#b09e3e]/30">
        <div className="max-w-6xl mx-auto px-4 py-20 space-y-6">
          <span className="inline-block px-3 py-1 text-xs tracking-widest font-semibold rounded-full bg-[#11550b] text-white border border-[#b09e3e]/50">
            {t('hero.badge')}
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight max-w-4xl">
            {t('hero.title')}
          </h1>
          <p className="text-lg text-white/75 max-w-2xl leading-relaxed">{t('hero.subtitle')}</p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button onClick={() => onNavigate('product-cs')} className="btn-tria text-base px-6 py-3">
              {t('hero.ctaCourse')} <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => onNavigate('product-ds')} className="btn-gold text-base px-6 py-3">
              {t('hero.ctaDollar')}
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 space-y-8">
        <div className="border-l-4 border-[#11550b] pl-4">
          <p className="text-xs uppercase tracking-widest text-[#b09e3e] font-semibold">TRIAGRONOMIA</p>
          <h2 className="font-serif text-3xl font-bold">{t('philosophy.title')}</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="card-editorial p-6 space-y-3">
            <Sprout className="w-8 h-8 text-[#11550b]" />
            <h3 className="font-serif text-xl font-bold">{t('philosophy.p1Title')}</h3>
            <p className="text-sm opacity-80 leading-relaxed">{t('philosophy.p1Desc')}</p>
          </div>
          <div className="card-editorial p-6 space-y-3">
            <BarChart3 className="w-8 h-8 text-[#b09e3e]" />
            <h3 className="font-serif text-xl font-bold">{t('philosophy.p2Title')}</h3>
            <p className="text-sm opacity-80 leading-relaxed">{t('philosophy.p2Desc')}</p>
          </div>
          <div className="card-editorial p-6 space-y-3">
            <ShieldCheck className="w-8 h-8 text-[#11550b]" />
            <h3 className="font-serif text-xl font-bold">{t('philosophy.p3Title')}</h3>
            <p className="text-sm opacity-80 leading-relaxed">{t('philosophy.p3Desc')}</p>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 space-y-6">
        <h2 className="font-serif text-3xl font-bold">{t('nav.products')}</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-editorial p-8 border-t-4 border-t-[#11550b] flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-bold tracking-widest text-[#11550b] uppercase">TURF & CLUB ERP</span>
              <h3 className="font-serif text-2xl font-bold">Course-Sentinel</h3>
              <p className="text-sm opacity-80">{t('products.csDesc')}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => onNavigate('product-cs')} className="btn-tria text-sm">
                {t('hero.ctaCourse')}
              </button>
              <button onClick={() => onNavigate('login')} className="px-4 py-2 rounded-lg border border-current/20 text-sm">
                {t('products.accessBtn')}
              </button>
            </div>
          </div>

          <div className="card-editorial p-8 border-t-4 border-t-[#b09e3e] flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-bold tracking-widest text-[#b09e3e] uppercase">DISEASE PREDICTION</span>
              <h3 className="font-serif text-2xl font-bold">DollarSpot Sentinel</h3>
              <p className="text-sm opacity-80">{t('products.dsDesc')}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => onNavigate('product-ds')} className="btn-gold text-sm">
                {t('hero.ctaDollar')}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export const ProductDetailPage: React.FC<{ product: 'cs' | 'ds'; onNavigate: (p: string) => void }> = ({
  product,
  onNavigate,
}) => {
  const { t } = useTranslation();
  const isCS = product === 'cs';

  return (
    <div className="max-w-5xl mx-auto px-4 py-14 space-y-10">
      <div className="card-editorial p-8 md:p-12 border-t-4 border-t-[#11550b] space-y-6">
        <span className="text-xs font-bold tracking-widest uppercase text-[#b09e3e]">TRIAGRONOMIA SUITE</span>
        <h1 className="font-serif text-4xl font-bold">
          {isCS ? 'Course-Sentinel' : 'DollarSpot Sentinel'}
        </h1>
        <p className="text-base opacity-85 max-w-3xl leading-relaxed">
          {isCS ? t('products.csDesc') : t('products.dsDesc')}
        </p>

        {isCS ? (
          <div className="grid md:grid-cols-3 gap-4 pt-4">
            <div className="p-4 rounded-lg bg-[#f6f5f0] dark:bg-white/5 border border-current/10">
              <div className="font-bold text-sm text-[#11550b] mb-1">1. Operations & Field</div>
              <p className="text-xs opacity-80">Registro touch Greenkeeper, matrici lookup anti-errore, flotta macchinari e officina.</p>
            </div>
            <div className="p-4 rounded-lg bg-[#f6f5f0] dark:bg-white/5 border border-current/10">
              <div className="font-bold text-sm text-[#11550b] mb-1">2. Meteo & Irrigation Pro</div>
              <p className="text-xs opacity-80">ET0 reale, deficit mobile 7 giorni, calcolo ore/litri Green-Tee-Fairway e alert vento.</p>
            </div>
            <div className="p-4 rounded-lg bg-[#f6f5f0] dark:bg-white/5 border border-current/10">
              <div className="font-bold text-sm text-[#b09e3e] mb-1">3. Financial Control</div>
              <p className="text-xs opacity-80">Control Room Direzione con costi orari, carburanti, magazzino ed export PDF.</p>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-lg bg-[#f6f5f0] dark:bg-white/5 border border-current/10 flex items-center gap-3">
            <Droplets className="w-6 h-6 text-[#b09e3e]" />
            <p className="text-sm">Modello Smith-Kerns & indici microclimatici integrati nell'ecosistema Triagronomia.</p>
          </div>
        )}

        <div className="pt-4">
          <button onClick={() => onNavigate('login')} className="btn-tria px-6 py-3">
            {t('products.accessBtn')} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const LoginPage: React.FC<{ onSuccess: (token: string) => void; expiredReason?: boolean }> = ({
  onSuccess,
  expiredReason,
}) => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('cs_token', data.token);
      onSuccess(data.token);
    } catch (err: any) {
      setError(err.code || 'LOGIN_FAILED');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      {expiredReason && (
        <div className="mb-6 p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-200 flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-sm">{t('app.licenseExpiredTitle')}</div>
            <p className="text-xs mt-1">{t('app.licenseExpiredMsg')}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card-editorial p-8 space-y-5">
        <div className="flex items-center gap-2 text-[#11550b]">
          <Lock className="w-5 h-5" />
          <h1 className="font-serif text-2xl font-bold">{t('nav.login')}</h1>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-600 text-xs">{error}</div>}

        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase opacity-75">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg bg-transparent border border-current/20"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase opacity-75">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg bg-transparent border border-current/20"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-tria w-full py-3">
          {loading ? '...' : t('nav.login')}
        </button>
      </form>
    </div>
  );
};
