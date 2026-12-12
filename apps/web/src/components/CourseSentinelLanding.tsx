import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight, ClipboardCheck, Wrench, Droplets, Fuel, FileSpreadsheet,
  Mic, Users, ShieldCheck, BarChart3, CheckCircle2
} from 'lucide-react';

export const CourseSentinelLanding: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'it' | 'en' | 'fr';
  const [showModal, setShowModal] = useState(false);
  const [leadSent, setLeadSent] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadClub, setLeadClub] = useState('');

  const copy = {
    it: {
      hero1: 'Il tuo campo non si gestisce a intuito.',
      hero2: 'Si governa con i dati.',
      sub: 'Course Sentinel trasforma ogni ora di lavoro, ogni litro di carburante e ogni millimetro d’acqua in controllo economico e operativo per Superintendent e Direzione.',
      rolesBadge: 'UN UNICO ECOSISTEMA, 4 VISTE DEDICATE',
      rolesTitle: 'Progettato per ogni figura del circolo.',
      formTitle: 'Richiedi accesso per il tuo Circolo.',
      formSub: 'Triagronomia attiva nuovi circoli con configurazione personalizzata di aree, flotta macchinari e tariffe. Compila il modulo per fissare una presentazione riservata.',
      formBtn: 'Richiedi Presentazione Riservata',
      formOk: 'Richiesta registrata. Il team Triagronomia ti contatterà a breve.',
    },
    en: {
      hero1: 'Your course is not managed by guesswork.',
      hero2: 'It is governed by data.',
      sub: 'Course Sentinel turns every working hour, liter of fuel, and millimeter of water into financial and operational control for Superintendents and Club Management.',
      rolesBadge: 'ONE ECOSYSTEM, 4 DEDICATED VIEWS',
      rolesTitle: 'Built for every role at the golf club.',
      formTitle: 'Request access for your Golf Club.',
      formSub: 'Triagronomia onboards new clubs with custom setup for course areas, machinery fleet, and cost rates. Fill in the form to schedule a private demo.',
      formBtn: 'Request Private Demo',
      formOk: 'Request received. The Triagronomia team will contact you shortly.',
    },
    fr: {
      hero1: 'Votre parcours ne se gère pas à l’intuition.',
      hero2: 'Il se pilote par les données.',
      sub: 'Course Sentinel transforme chaque heure de travail, litre de carburant et millimètre d’eau en contrôle économique et opérationnel pour le Superintendent et la Direction.',
      rolesBadge: 'UN ÉCOSYSTÈME UNIQUE, 4 VUES DÉDIÉES',
      rolesTitle: 'Conçu pour chaque acteur du golf.',
      formTitle: 'Demandez un accès pour votre Golf.',
      formSub: 'Triagronomia déploie de nouveaux parcours avec configuration sur mesure des zones, du parc machines et des tarifs. Remplissez le formulaire pour une démonstration.',
      formBtn: 'Demander une Démonstration',
      formOk: 'Demande enregistrée. L’équipe Triagronomia vous contactera rapidement.',
    },
  }[lang] || {
    hero1: 'Il tuo campo non si gestisce a intuito.',
    hero2: 'Si governa con i dati.',
    sub: 'Course Sentinel trasforma ogni ora di lavoro, ogni litro di carburante e ogni millimetro d’acqua in controllo economico e operativo per Superintendent e Direzione.',
    rolesBadge: 'UN UNICO ECOSISTEMA, 4 VISTE DEDICATE',
    rolesTitle: 'Progettato per ogni figura del circolo.',
    formTitle: 'Richiedi accesso per il tuo Circolo.',
    formSub: 'Triagronomia attiva nuovi circoli con configurazione personalizzata di aree, flotta macchinari e tariffe.',
    formBtn: 'Richiedi Presentazione Riservata',
    formOk: 'Richiesta registrata. Il team Triagronomia ti contatterà a breve.',
  };

  return (
    <div className="pb-20">
      <section className="relative overflow-hidden bg-[#0B0F19]/80 text-white py-24 px-6 border-b border-[#B8964A]/30">
        <img src="/hero-green.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/75 via-[#0B0F19]/50 to-transparent" />
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <span className="inline-block px-3.5 py-1 text-xs tracking-[0.2em] uppercase font-bold rounded-full bg-[#0A4A2C] text-[#D4B46A] border border-[#B8964A]/40">
            TRIAGRONOMIA • TURF &amp; CLUB ERP
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight">
            {copy.hero1}<br /><span className="text-[#B8964A] italic">{copy.hero2}</span>
          </h1>
          <p className="text-lg text-slate-300 font-light max-w-2xl mx-auto leading-relaxed">{copy.sub}</p>
          <div className="flex flex-wrap justify-center gap-4 pt-3">
            <button onClick={() => onNavigate('login')} className="px-8 py-4 rounded-full bg-[#0A4A2C] hover:bg-[#136B42] text-white font-bold shadow-lg transition flex items-center gap-2">
              {t('products.accessBtn')} <ArrowRight className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => { setShowModal(true); setLeadSent(false); }} className="px-7 py-4 rounded-full bg-[#B8964A] hover:bg-[#D4B46A] text-[#0B0F19] font-bold transition">{copy.formBtn}</button>
            
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-20 space-y-14">
        <div className="text-center space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B8964A] font-bold">CONTROLLO TOTALE</p>
          <h2 className="font-serif text-3xl md:text-5xl font-bold">Non è un semplice foglio ore.<br />È la sala regia del circolo.</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="card-editorial p-7 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#0A4A2C]/10 dark:bg-[#0A4A2C]/40 flex items-center justify-center"><ClipboardCheck className="w-6 h-6 text-[#0A4A2C] dark:text-[#D4B46A]" /></div>
            <h3 className="text-xl font-bold">Registro Campo &amp; Walkie-Talkie</h3>
            <p className="text-sm opacity-80 leading-relaxed">I greenkeeper registrano i lavori in 10 secondi dal telefono, anche a voce. Le matrici di compatibilità impediscono di associare macchine o prodotti sbagliati.</p>
          </div>
          <div className="card-editorial p-7 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#B8964A]/15 flex items-center justify-center"><Wrench className="w-6 h-6 text-[#B8964A]" /></div>
            <h3 className="text-xl font-bold">Parco Macchine &amp; Officina</h3>
            <p className="text-sm opacity-80 leading-relaxed">Conteggio automatico ore macchina, avvisi scadenza tagliandi, registro guasti, fermi tecnici e tracciamento consumi di gasolio, benzina ed elettrico.</p>
          </div>
          <div className="card-editorial p-7 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#0A4A2C]/10 dark:bg-[#0A4A2C]/40 flex items-center justify-center"><Droplets className="w-6 h-6 text-[#0A4A2C] dark:text-[#D4B46A]" /></div>
            <h3 className="text-xl font-bold">Irrigazione Scientifica ET0</h3>
            <p className="text-sm opacity-80 leading-relaxed">Calcolo giornaliero dell&apos;evapotraspirazione e del deficit idrico a 7 giorni sulle coordinate del circolo, con tempi e litri consigliati per Green, Tee e Fairway.</p>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20 space-y-10">
        <div className="text-center space-y-2">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B8964A] font-bold">{copy.rolesBadge}</p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold">{copy.rolesTitle}</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="card-editorial p-6 border-t-4 border-t-[#0A4A2C] space-y-2.5">
            <Mic className="w-6 h-6 text-[#0A4A2C] dark:text-[#D4B46A]" />
            <h3 className="font-bold text-lg">Greenkeeper</h3>
            <p className="text-xs opacity-80 leading-relaxed">Interfaccia mobile essenziale con Walkie-Talkie vocale e tasti touch rapidi per registrare lavori e guasti in pochi secondi.</p>
          </div>
          <div className="card-editorial p-6 border-t-4 border-t-[#0A4A2C] space-y-2.5">
            <Users className="w-6 h-6 text-[#0A4A2C] dark:text-[#D4B46A]" />
            <h3 className="font-bold text-lg">Superintendent</h3>
            <p className="text-xs opacity-80 leading-relaxed">Validazione lavori giornalieri, controllo ore squadra, stato manutenzione mezzi, tagliandi e scorte magazzino.</p>
          </div>
          <div className="card-editorial p-6 border-t-4 border-t-[#B8964A] space-y-2.5">
            <ShieldCheck className="w-6 h-6 text-[#B8964A]" />
            <h3 className="font-bold text-lg">Agronomo</h3>
            <p className="text-xs opacity-80 leading-relaxed">Supervisione multi-circolo, sincronizzazione dati meteo ET0, bilancio idrico e piani irrigui per area.</p>
          </div>
          <div className="card-editorial p-6 border-t-4 border-t-[#B8964A] space-y-2.5">
            <BarChart3 className="w-6 h-6 text-[#B8964A]" />
            <h3 className="font-bold text-lg">Direzione</h3>
            <p className="text-xs opacity-80 leading-relaxed">Cruscotto costi reali per manodopera, mezzi, carburanti e prodotti, tariffe personalizzabili ed export PDF.</p>
          </div>
        </div>
      </section>

      <section className="bg-[#0B0F19] text-white py-20 px-6 border-y border-[#B8964A]/25">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#B8964A]">PER DIREZIONE &amp; SUPERINTENDENT</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold leading-tight">Sai esattamente quanto costa ogni singola buca o area.</h2>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">Manodopera, ammortamento orario dei mezzi, carburante e scarico automatico del magazzino confluiscono in tempo reale nel Cruscotto Costi, pronti per l&apos;export PDF.</p>
            <button onClick={() => onNavigate('login')} className="btn-gold px-7 py-3.5 rounded-full">Accedi alla Piattaforma <ArrowRight className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1"><Fuel className="w-5 h-5 text-[#B8964A] mb-2" /><div className="font-bold text-lg">Costi Reali</div><p className="text-xs text-slate-400">Manodopera, mezzi, carburante e prodotti calcolati al centesimo.</p></div>
            <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1"><FileSpreadsheet className="w-5 h-5 text-[#D4B46A] mb-2" /><div className="font-bold text-lg">Report PDF</div><p className="text-xs text-slate-400">Rendiconti periodici e schede manutenzione pronte per il CdA.</p></div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pt-20 space-y-10">
        <div className="text-center space-y-2">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B8964A] font-bold">DETTAGLI OPERATIVI</p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold">Zero errori sul campo, zero sorprese a fine mese.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="card-editorial p-7 space-y-3 border-l-4 border-l-[#0A4A2C]">
            <h3 className="text-xl font-bold">Magazzino &amp; Scarico Automatico</h3>
            <p className="text-sm opacity-80 leading-relaxed">Ogni prodotto utilizzato durante un lavoro viene scalato istantaneamente dalle giacenze, con avvisi automatici quando un articolo scende sotto la scorta minima.</p>
          </div>
          <div className="card-editorial p-7 space-y-3 border-l-4 border-l-[#B8964A]">
            <h3 className="text-xl font-bold">Matrici Anti-Errore</h3>
            <p className="text-sm opacity-80 leading-relaxed">Le regole di compatibilità filtrano automaticamente macchinari, attrezzi e lavorazioni in base all&apos;area selezionata, evitando errori operativi sul tappeto erboso.</p>
          </div>
          <div className="card-editorial p-7 space-y-3 border-l-4 border-l-[#0A4A2C]">
            <h3 className="text-xl font-bold">Tariffe Su Misura &amp; Multilingua</h3>
            <p className="text-sm opacity-80 leading-relaxed">Costi orari di ogni singolo operatore e mezzo, prezzi carburante aggiornabili e interfaccia completa in Italiano, Inglese e Francese per squadre internazionali.</p>
          </div>
        </div>
      </section>
          {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-md card-editorial p-8 rounded-3xl border-t-4 border-t-[#B8964A] space-y-5 relative" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setShowModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 font-bold text-sm">✕</button>
            <div className="text-center space-y-1.5">
              <h2 className="font-serif text-2xl font-bold">{copy.formTitle}</h2>
              <p className="text-xs opacity-75">{copy.formSub}</p>
            </div>
            {leadSent ? (
              <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-[#0A4A2C] dark:text-emerald-400 mx-auto" />
                <p className="text-sm font-bold">{copy.formOk}</p>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setLeadSent(true); }} className="space-y-3.5">
                <div><label className="block text-xs font-bold mb-1">Nome e Cognome</label><input required value={leadName} onChange={(e) => setLeadName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/15 text-sm" placeholder="Mario Rossi" /></div>
                <div><label className="block text-xs font-bold mb-1">Email professionale</label><input type="email" required value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/15 text-sm" placeholder="direzione@golfclub.it" /></div>
                <div><label className="block text-xs font-bold mb-1">Nome del Circolo</label><input required value={leadClub} onChange={(e) => setLeadClub(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/15 text-sm" placeholder="Golf Club..." /></div>
                <button type="submit" className="btn-tria w-full py-3 rounded-xl font-bold">{copy.formBtn}</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
