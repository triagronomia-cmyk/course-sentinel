import React, { useState, useRef } from 'react';
import { Mic, MicOff, Sparkles } from 'lucide-react';

interface ParsedVoice {
  employeeId?: string;
  areaId?: string;
  workTypeId?: string;
  machineId?: string;
  attachmentId?: string;
  hoursWorked?: string;
  fuelType?: string;
  fuelLiters?: string;
  productId?: string;
  productQty?: string;
  isMaintenance?: boolean;
  maintCategory?: string;
  partsCostEur?: string;
  rawText?: string;
}

interface Props {
  bootstrap: any;
  lang: string;
  onParsed: (data: ParsedVoice, transcript: string) => void;
  onClear?: () => void;
}

const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ');

function matchBest(text: string, list: any[], keys: string[]): string | undefined {
  const words = norm(text).split(/\s+/).filter((w) => w.length >= 3);
  let bestId: string | undefined;
  let bestScore = 0;
  for (const item of list || []) {
    const label = norm(keys.map((k) => item[k] || '').join(' '));
    const tokens = label.split(/\s+/).filter((t) => t.length >= 3);
    let score = 0;
    for (const t of tokens) {
      if (words.some((w) => w === t || (t.length >= 4 && w.startsWith(t.slice(0, 4))))) score += t.length;
    }
    if (score > bestScore) { bestScore = score; bestId = item.id; }
  }
  return bestScore > 0 ? bestId : undefined;
}
function parseSpokenWork(raw: string, bootstrap: any): ParsedVoice {
  const txt = norm(raw).replace(/\bmezza\b/g, '0.5').replace(/\bmezzo\b/g, '0.5');
  const out: ParsedVoice = {};

  out.employeeId = matchBest(txt, bootstrap.employees, ['fullName', 'code']);
  out.areaId = matchBest(txt, bootstrap.areas, ['nameIt', 'nameEn', 'nameFr', 'code']);
  out.workTypeId = matchBest(txt, bootstrap.workTypes, ['nameIt', 'nameEn', 'nameFr', 'code']);
  out.machineId = matchBest(txt, bootstrap.machines, ['name']);
  out.attachmentId = matchBest(txt, bootstrap.attachments, ['name']);
  out.productId = matchBest(txt, bootstrap.products, ['name']);

  const hrsMatch = txt.match(/(\d+(?:[.,]\d+)?)\s*(?:ore|ora|hours|hour|heures|heure)\b/);
  if (hrsMatch) out.hoursWorked = hrsMatch[1].replace(',', '.');

  if (/\b(gasolio|diesel|gazole)\b/.test(txt)) out.fuelType = 'GASOLIO';
  else if (/\b(benzina|petrol|gasoline|essence)\b/.test(txt)) out.fuelType = 'BENZINA';
  else if (/\b(miscela|mix|melange)\b/.test(txt)) out.fuelType = 'MISCELA';

  const fuelMatch = txt.match(/(\d+(?:[.,]\d+)?)\s*(?:litri|litro|liters|litres|l)\s*(?:di\s*)?(?:gasolio|diesel|benzina|miscela|carburante|fuel|essence|gazole)/);
  if (fuelMatch) out.fuelLiters = fuelMatch[1].replace(',', '.');

  const qtyMatches = [...txt.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:kg|chili|chilo|chilogrammi|litri|litro|grammi|g|l)\b/g)];
  for (const m of qtyMatches) {
    const val = m[1].replace(',', '.');
    if (val !== out.fuelLiters) { out.productQty = val; break; }
  }
  if (/\b(officina|tagliando|affilatura|guasto|riparazion|ricambi|gomme|batteri)\b/.test(txt)) {
    out.isMaintenance = true;
    if (/\b(tagliando|olio|filtr)\b/.test(txt)) out.maintCategory = "TAGLIANDO";
    else if (/\b(affilatur|lame|cilindr)\b/.test(txt)) out.maintCategory = "AFFILATURA";
    else if (/\b(gomm|batteri)\b/.test(txt)) out.maintCategory = "GOMME_BATTERIE";
    else out.maintCategory = "GUASTO";
  }
  const eurMatch = txt.match(/(\d+(?:[.,]\d+)?)\s*(?:euro|eur)\b/);
  if (eurMatch) out.partsCostEur = eurMatch[1].replace(",", ".");
  out.rawText = raw;
  return out;
}

export const WalkieTalkieInput: React.FC<Props> = ({ bootstrap, lang, onParsed, onClear }) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [unsupported, setUnsupported] = useState(false);
  const recRef = useRef<any>(null);

  const toggleMic = () => {
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) { setUnsupported(true); return; }

    const rec = new SpeechRec();
    rec.lang = lang === 'en' ? 'en-US' : lang === 'fr' ? 'fr-FR' : 'it-IT';
    rec.interimResults = true;
    rec.continuous = false;

    rec.onstart = () => { setListening(true); setTranscript(''); };
    rec.onresult = (e: any) => {
      const text = Array.from(e.results).map((r: any) => r[0].transcript).join(' ');
      setTranscript(text);
      if (e.results[0]?.isFinal) {
        onParsed(parseSpokenWork(text, bootstrap), text);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={toggleMic}
        className={`px-12 py-5 rounded-3xl flex items-center justify-center text-white shadow-lg transition-all active:scale-[0.97] ${listening ? "bg-red-600 animate-pulse" : "bg-[#0A4A2C] hover:bg-[#136B42]"}`}
        aria-label="Microfono"
      >
        <span className="w-20 h-20 rounded-full bg-black/20 border-2 border-[#B8964A] flex items-center justify-center shadow-inner">
          {listening ? <MicOff className="w-11 h-11 text-white" /> : <Mic className="w-11 h-11 text-white" />}
        </span>
      </button>

      <div className="flex items-center justify-center gap-2.5">
        <div className={`px-5 py-2.5 rounded-2xl flex items-center justify-center text-white font-display font-extrabold tracking-wide shadow-md transition-all active:scale-[0.98] ${listening ? "bg-red-600 animate-pulse" : "bg-[#0A4A2C] hover:bg-[#136B42]"}`}
        >
          <span className="text-base sm:text-lg uppercase">
            {listening ? "IN ASCOLTO..." : "TOCCA PER PARLARE"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => { setTranscript(""); onClear?.(); }}
          className="px-4 py-2.5 rounded-2xl bg-[#0A4A2C] hover:bg-[#136B42] text-red-500 font-display font-black text-lg shadow-md transition-all active:scale-[0.98] flex items-center justify-center"
          title="Azzera campi"
        >
          ✕
        </button>
      </div>

      {(transcript || unsupported) && (
        <p className="text-xs text-center font-medium text-slate-600 dark:text-slate-300 px-2">
          {unsupported ? "Microfono non supportato su questo browser." : `"${transcript}"`}
        </p>
      )}
    </div>
  );
};
