import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Sprout, ShieldCheck, BarChart3, ArrowRight, Droplets, Activity,
  Cpu, Layers, CheckCircle2, Compass
} from 'lucide-react';

export const CompanyHomeLanding: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-20 pb-24">
      <section className="relative overflow-hidden bg-[#0B0F19]/80 text-white border-b border-[#B8964A]/30">
        <img src="/hero-green.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F19]/85 via-[#0B0F19]/65 to-[#0A4A2C]/40" />
        <div className="relative max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-6">
            <span className="inline-block px-3.5 py-1 text-xs tracking-[0.2em] uppercase font-bold rounded-full bg-[#0A4A2C] text-[#D4B46A] border border-[#B8964A]/40">
              {t('hero.badge')}
            </span>
            <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight">{t('hero.title')}</h1>
            <p className="text-lg text-slate-200 max-w-2xl leading-relaxed">{t('hero.subtitle')}</p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button onClick={() => onNavigate('product-cs')} className="btn-gold text-base px-7 py-3.5 rounded-full">
                {t('hero.ctaCourse')}
              </button>
              <button onClick={() => onNavigate('product-ds')} className="px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/25 font-semibold transition">
                {t('hero.ctaDollar')}
              </button>
            </div>
          </div>
          <div className="md:col-span-4 flex justify-center">
            <div className="p-8 rounded-3xl bg-[#0B0F19]/75 border border-[#B8964A]/40 text-center space-y-3">
              <img src="/logo-simbolo.png" alt="Triagronomia" className="w-24 h-24 mx-auto object-contain" />
              <div className="font-serif text-lg font-bold text-[#D4B46A] tracking-wider">TRIAGRONOMIA</div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-300">Turf Science &amp; Intelligence</div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 space-y-8">
        <div className="border-l-4 border-[#0A4A2C] pl-4 space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B8964A] font-bold">IL METODO TRIAGRONOMIA</p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold">{t('philosophy.title')}</h2>
          <p className="text-sm md:text-base opacity-75 max-w-3xl">Uniamo esperienza agronomica diretta sui percorsi da campionato e ingegneria del software per dare a Circoli, Superintendent e Consulenti strumenti concreti di decisione.</p>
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

      <section className="bg-[#0B0F19] text-white py-20 px-6 border-y border-[#B8964A]/25">
        <div className="max-w-6xl mx-auto grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-6 space-y-4">
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#B8964A]">PERCHÉ CAMBIARE PARADIGMA</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold leading-tight">Gestire un campo da golf oggi richiede precisione scientifica e controllo dei costi.</h2>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              Restrizioni normative sui principi attivi, anomalie climatiche sempre più frequenti e costi crescenti di acqua, energia e macchinari rendono superata la gestione basata su abitudini o registri cartacei.
            </p>
          </div>
          <div className="md:col-span-6 grid sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5">
              <Activity className="w-5 h-5 text-[#B8964A]" />
              <div className="font-bold">Difesa Predittiva Patogeni</div>
              <p className="text-xs text-slate-300 leading-relaxed">Anticipare l&apos;insorgenza del Dollar Spot tramite indici microclimatici orari, intervenendo prima dei danni visibili.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5">
              <ShieldCheck className="w-5 h-5 text-[#D4B46A]" />
              <div className="font-bold">Ottimizzazione Fitosanitaria</div>
              <p className="text-xs text-slate-300 leading-relaxed">Monitorare la curva di decadimento della copertura attiva per evitare trattamenti a calendario e ridurre gli input chimici.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5">
              <Droplets className="w-5 h-5 text-[#B8964A]" />
              <div className="font-bold">Gestione Operativa del Campo</div>
              <p className="text-xs text-slate-300 leading-relaxed">Organizzazione quotidiana della squadra, tracciamento lavorazioni, manutenzione mezzi e scorte magazzino in un unico flusso digitale.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5">
              <Layers className="w-5 h-5 text-[#D4B46A]" />
              <div className="font-bold">Controllo Costi &amp; Squadra</div>
              <p className="text-xs text-slate-300 leading-relaxed">Ore operatore, parco macchine, officina e magazzino trasformati in rendiconti economici oggettivi per Direzione e CdA.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 space-y-10">
        <div className="text-center space-y-2">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B8964A] font-bold">L&apos;ECOSISTEMA SOFTWARE</p>
          <h2 className="font-serif text-3xl md:text-5xl font-bold">Due piattaforme specializzate.<br />Un&apos;unica visione agronomica.</h2>
          <p className="text-sm md:text-base opacity-75 max-w-2xl mx-auto">Esplora i due sistemi sviluppati da Triagronomia per coprire sia la difesa predittiva del tappeto erboso sia la gestione operativa ed economica del circolo.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="card-editorial p-8 border-t-4 border-t-[#0A4A2C] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-bold tracking-widest text-[#0A4A2C] dark:text-[#D4B46A] uppercase">TURF &amp; CLUB ERP</span>
              <h3 className="font-serif text-3xl font-bold">Course Sentinel</h3>
              <p className="text-sm opacity-80 leading-relaxed">{t('products.csDesc')}</p>
              <ul className="space-y-2 pt-2 text-xs md:text-sm">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#0A4A2C] shrink-0" /> Registro lavori campo con Walkie-Talkie vocale</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#0A4A2C] shrink-0" /> Controllo costi reali, ore squadra, flotta e officina</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#0A4A2C] shrink-0" /> Calcolo irriguo giornaliero ET0 e deficit idrico 7 giorni</li>
              </ul>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button onClick={() => onNavigate('product-cs')} className="btn-tria text-sm px-7 py-3 rounded-full">{t('hero.ctaCourse')}</button>
            </div>
          </div>

          <div className="card-editorial p-8 border-t-4 border-t-[#B8964A] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-bold tracking-widest text-[#B8964A] uppercase">DISEASE PREDICTION</span>
              <h3 className="font-serif text-3xl font-bold">DollarSpot Sentinel</h3>
              <p className="text-sm opacity-80 leading-relaxed">{t('products.dsDesc')}</p>
              <ul className="space-y-2 pt-2 text-xs md:text-sm">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#B8964A] shrink-0" /> Indice di rischio giornaliero e previsione a 5 giorni</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#B8964A] shrink-0" /> Semaforo operativo (Verde, Giallo, Rosso) e curva di decadimento</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#B8964A] shrink-0" /> Supporto decisionale per ottimizzare finestra e frequenza dei trattamenti</li>
              </ul>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button onClick={() => onNavigate('product-ds')} className="btn-gold text-sm px-7 py-3 rounded-full">{t('hero.ctaDollar')}</button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6">
        <div className="card-editorial p-8 md:p-10 rounded-3xl border-l-4 border-l-[#B8964A] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#B8964A]">
              <Compass className="w-4 h-4" /> CONSULENZA &amp; SVILUPPO
            </div>
            <h3 className="font-serif text-2xl font-bold">Sviluppati da chi vive il campo ogni giorno.</h3>
            <p className="text-sm opacity-80 leading-relaxed">
              Ogni modulo Triagronomia nasce dall&apos;esperienza diretta nella gestione agronomica di percorsi da golf di alto livello ed è configurato su misura per le reali esigenze del tuo circolo.
            </p>
          </div>
          </div>
      </section>
    </div>
  );
};
