import React, { useState } from 'react';
import { ExternalLink, CheckCircle2, Sliders, Globe, FileText, ShieldCheck } from 'lucide-react';

export const DollarSpotLanding: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [club, setClub] = useState('');

  return (
    <div className="pb-20">
      <section className="relative py-24 min-h-[620px] flex items-center justify-center overflow-hidden bg-[#0B0F19] text-white border-b border-[#B8964A]/30">
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
          <img src="/elmo.png" alt="" className="w-[620px] sm:w-[820px] max-w-none h-auto object-contain brightness-0 invert opacity-[0.13] select-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-transparent to-[#0B0F19]/40" />
        </div>
        <div className="relative text-center px-6 max-w-4xl mx-auto space-y-6">
          <span className="inline-block px-3.5 py-1 text-xs tracking-[0.2em] uppercase font-bold rounded-full bg-[#0A4A2C] text-[#D4B46A] border border-[#B8964A]/40">
            TRIAGRONOMIA • DISEASE PREDICTION
          </span>
          <h1 className="font-serif text-4xl md:text-7xl font-bold leading-tight">
            Il dollar spot non si cura.<br /><span className="text-[#B8964A] italic">Si anticipa.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 font-light max-w-2xl mx-auto leading-relaxed">
            DollarSpot Sentinel è il sistema predittivo che protegge il tuo tappeto erboso, con 48 ore di anticipo rispetto ai sintomi. Sviluppato per i professionisti che non possono permettersi errori.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <a
              href="https://dollarspot.https://triagronomia.com"
              target="_blank"
              rel="noreferrer"
              className="px-8 py-4 rounded-full bg-white text-[#0B0F19] font-bold text-base hover:bg-[#B8964A] transition shadow-lg inline-flex items-center gap-2"
            >
              Accedi a DollarSpot Sentinel <ExternalLink className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => { setShowModal(true); setSent(false); }}
              className="px-8 py-4 rounded-full bg-[#0A4A2C] text-white font-semibold text-base hover:bg-[#136B42] transition shadow-lg border border-[#B8964A]/40"
            >
              Richiedi l&apos;accesso esclusivo
            </button>
          </div>
        </div>
      </section>

      <section className="bg-[#0B0F19] border-t border-white/10 py-10 px-6 text-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
          <div className="pt-4 md:pt-0 px-4">
            <p className="font-serif text-4xl md:text-5xl font-bold text-[#B8964A] mb-2">Fino al -30%</p>
            <p className="text-sm text-slate-300 font-light">di trattamenti preventivi superflui rispetto ai programmi a calendario</p>
          </div>
          <div className="pt-6 md:pt-0 px-4">
            <p className="font-serif text-4xl md:text-5xl font-bold text-white mb-2">48–72 ore</p>
            <p className="text-sm text-slate-300 font-light">di anticipo previsionale prima della comparsa visibile dei sintomi</p>
          </div>
          <div className="pt-6 md:pt-0 px-4">
            <p className="font-serif text-4xl md:text-5xl font-bold text-[#B8964A] mb-2">0 Hardware</p>
            <p className="text-sm text-slate-300 font-light">nessuna centralina da installare sul campo: attivazione immediata via GPS</p>
          </div>
        </div>
      </section>

      <section className="py-20 text-center px-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <span className="text-[#B8964A] font-bold tracking-widest text-xs uppercase block">Il Problema</span>
          <h2 className="font-serif text-3xl md:text-5xl font-bold leading-tight">Ogni focolaio è un&apos;emergenza.<br />Ogni emergenza è un costo.</h2>
          <p className="text-lg opacity-75 font-light leading-relaxed">Il dollar spot non perdona l&apos;esitazione. Quando compaiono i sintomi, hai già perso. I trattamenti a calendario fanno spendere troppo. L&apos;occhio umano, da solo, non può prevedere il microclima.</p>
          <p className="font-serif text-2xl italic text-[#0A4A2C] dark:text-[#D4B46A]">&ldquo;Basta rincorrere le emergenze. Inizia a prevenire i danni.&rdquo;</p>
        </div>
      </section>

      <section id="soluzione" className="py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-[#B8964A] font-bold tracking-widest text-xs uppercase block">La Soluzione</span>
            <h2 className="font-serif text-3xl md:text-5xl font-bold">Un colore. Una decisione. Zero dubbi.</h2>
            <p className="text-base md:text-lg opacity-75 max-w-2xl mx-auto">Niente dashboard complicate. Niente curve incomprensibili. Sentinel analizza il meteo iper-locale del tuo campo e ti restituisce un semaforo chiaro.</p>
          </div>
          <div className="max-w-5xl mx-auto bg-slate-900 rounded-3xl shadow-2xl border border-[#B8964A]/30 overflow-hidden">
            <div className="bg-slate-950 aspect-video w-full relative">
              <video className="w-full h-full object-contain" autoPlay muted loop controls playsInline preload="auto">
                <source src="/dollarspot-sentinel.mp4" type="video/mp4" />
                Il tuo browser non supporta la riproduzione video.
              </video>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="text-[#B8964A] font-bold tracking-widest text-xs uppercase block">Operatività Quotidiana</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold">Dal green al registro ufficiale in 3 passaggi.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card-editorial p-7 space-y-2.5">
              <span className="inline-block text-xs font-black tracking-widest uppercase text-[#B8964A]">01</span>
              <h3 className="text-lg font-bold">Attivazione immediata senza sensori</h3>
              <p className="text-sm opacity-80 leading-relaxed">Configuri il tuo percorso inserendo le coordinate GPS in pochi minuti. Nessuna centralina da acquistare, installare o mantenere sul campo.</p>
            </div>
            <div className="card-editorial p-7 space-y-2.5">
              <span className="inline-block text-xs font-black tracking-widest uppercase text-[#B8964A]">02</span>
              <h3 className="text-lg font-bold">Semaforo e Segnala Micelio</h3>
              <p className="text-sm opacity-80 leading-relaxed">Controlli ogni mattina la finestra di rischio. Se durante il giro sul green osservi micelio attivo, premi &ldquo;Segnala Micelio&rdquo; in un tocco e il sistema si autocalibra sul tuo campo.</p>
            </div>
            <div className="card-editorial p-7 space-y-2.5">
              <span className="inline-block text-xs font-black tracking-widest uppercase text-[#B8964A]">03</span>
              <h3 className="text-lg font-bold">Registro PDF a norma</h3>
              <p className="text-sm opacity-80 leading-relaxed">Annoti gli interventi eseguiti ed esporti in un clic il Registro dei Trattamenti in PDF, già adattato alla normativa del tuo Paese.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-[#B8964A] font-bold tracking-widest text-xs uppercase block">Interfaccia Operativa</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold">Tutto sotto controllo in un colpo d&apos;occhio.</h2>
            <p className="text-base opacity-75 max-w-2xl mx-auto">Semaforo di rischio giornaliero, effetto dei trattamenti attivi, previsione sui giorni successivi e comandi vocali in campo.</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-100 border-b border-slate-200">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="text-[11px] font-medium text-slate-400">triagronomia.com · Vista Campo</span>
              <span className="w-8" />
            </div>
            <img src="/app-preview.png" alt="Anteprima schermata DollarSpot Sentinel" className="w-full h-auto block" loading="lazy" />
          </div>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center">
            <h2 className="font-serif text-3xl md:text-5xl font-bold">Non è un esperimento.<br />È un vantaggio competitivo.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card-editorial p-7 space-y-3">
              <Sliders className="w-7 h-7 text-[#0A4A2C] dark:text-[#D4B46A]" />
              <h3 className="text-xl font-bold">Si calibra sul tuo campo.</h3>
              <p className="text-sm opacity-80 leading-relaxed">Ogni rilevamento di micelio che segnali nel tuo giro mattutino diventa un dato. Il sistema impara le specificità del tuo green. Più lo usi, più diventa preciso.</p>
            </div>
            <div className="card-editorial p-7 space-y-3">
              <Globe className="w-7 h-7 text-[#B8964A]" />
              <h3 className="text-xl font-bold">Il meteo è iper-locale.</h3>
              <p className="text-sm opacity-80 leading-relaxed">Le previsioni regionali non servono. Sentinel elabora i dati meteo esatti della tua latitudine e longitudine. Il microclima del tuo green non ha segreti.</p>
            </div>
            <div className="card-editorial p-7 space-y-3">
              <FileText className="w-7 h-7 text-[#0A4A2C] dark:text-[#D4B46A]" />
              <h3 className="text-xl font-bold">Difesa mirata e conforme.</h3>
              <p className="text-sm opacity-80 leading-relaxed">Tracciamento della copertura residua dei principi attivi e registro trattamenti sempre pronto per i controlli ufficiali.</p>
            </div>
          </div>
        </div>
      </section>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-md card-editorial p-8 rounded-3xl border-t-4 border-t-[#B8964A] space-y-5 relative" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setShowModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 font-bold text-sm">✕</button>
            <div className="text-center space-y-1.5">
              <ShieldCheck className="w-8 h-8 text-[#B8964A] mx-auto" />
              <h2 className="font-serif text-2xl font-bold">Richiedi l&apos;accesso esclusivo</h2>
              <p className="text-xs opacity-75">Compila i dati del tuo circolo o studio agronomico per attivare DollarSpot Sentinel.</p>
            </div>
            {sent ? (
              <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-[#0A4A2C] dark:text-emerald-400 mx-auto" />
                <p className="text-sm font-bold">Richiesta inviata. Il team Triagronomia ti contatterà a breve.</p>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-3.5">
                <div><label className="block text-xs font-bold mb-1">Nome e Cognome</label><input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/15 text-sm" placeholder="Mario Rossi" /></div>
                <div><label className="block text-xs font-bold mb-1">Email professionale</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/15 text-sm" placeholder="nome@golfclub.it" /></div>
                <div><label className="block text-xs font-bold mb-1">Circolo / Studio</label><input required value={club} onChange={(e) => setClub(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/15 text-sm" placeholder="Golf Club..." /></div>
                <button type="submit" className="btn-tria w-full py-3 rounded-xl font-bold">Invia Richiesta</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
