import React, { useState, useEffect, useCallback } from 'react';
import { ExternalLink, Copy, CheckCircle2, ShoppingCart, ShieldCheck, XCircle, Plus, AlertTriangle, Wrench } from 'lucide-react';
import { AppRole, apiFetch } from '../lib/api';

function getOemCatalogUrl(brand?: string) {
  const b = (brand || "").toLowerCase();
  if (b.includes("deere") || b.includes("john")) return "https://deere.com";
  if (b.includes("toro")) return "https://toro.com";
  if (b.includes("husqvarna")) return "https://husqvarna.com";
  if (b.includes("jacobsen")) return "https://jacobsen.com";
  return "https://deere.com";
}

export const OemPartsAndServicePanel: React.FC<{
  courseId: string;
  effectiveRole: AppRole;
  previewRole: AppRole | '';
  machines: any[];
}> = ({ courseId, effectiveRole, previewRole, machines }) => {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [copiedSerial, setCopiedSerial] = useState<string | null>(null);

  const [schMachineId, setSchMachineId] = useState('');
  const [schTitle, setSchTitle] = useState('');
  const [schInterval, setSchInterval] = useState('250');
  const [schParts, setSchParts] = useState('');

  const [ordMachineId, setOrdMachineId] = useState('');
  const [ordSupplier, setOrdSupplier] = useState('');
  const [ordUrgency, setOrdUrgency] = useState('NORMALE');
  const [ordNotes, setOrdNotes] = useState('');
  const [partCode, setPartCode] = useState('');
  const [partDesc, setPartDesc] = useState('');
  const [partQty, setPartQty] = useState('1');
  const [partPrice, setPartPrice] = useState('');
  const [draftItems, setDraftItems] = useState<Array<{ partCode: string; description: string; quantity: number; unitPriceEur: number }>>([]);

  const canApprove = ['ADMIN', 'DIREZIONE', 'SUPERINTENDENT'].includes(effectiveRole);

  const loadAll = useCallback(async () => {
    if (!courseId) return;
    const [s, o] = await Promise.all([
      apiFetch('/api/ops/service-schedules', { courseId, previewRole }),
      apiFetch('/api/ops/part-orders', { courseId, previewRole }),
    ]);
    setSchedules(s.schedules || []);
    setOrders(o.orders || []);
  }, [courseId, previewRole]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const openExplodedParts = (m: any) => {
    if (m.serialNumber) {
      navigator.clipboard?.writeText(m.serialNumber);
      setCopiedSerial(m.id);
      setTimeout(() => setCopiedSerial(null), 3500);
    }
    window.open(getOemCatalogUrl(m.brand), '_blank', 'noopener,noreferrer');
  };

  const addSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schMachineId || !schTitle) return;
    await apiFetch('/api/ops/service-schedules', {
      method: 'POST', courseId, previewRole,
      body: JSON.stringify({ machineId: schMachineId, title: schTitle, intervalHours: Number(schInterval) || 250, standardPartsNotes: schParts }),
    });
    setSchTitle(''); setSchParts('');
    loadAll();
  };

  const addDraftItem = () => {
    if (!partCode || !partDesc) return;
    setDraftItems((prev) => [...prev, { partCode, description: partDesc, quantity: Number(partQty) || 1, unitPriceEur: Number(partPrice) || 0 }]);
    setPartCode(''); setPartDesc(''); setPartQty('1'); setPartPrice('');
  };

  const submitPartOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (draftItems.length === 0) return;
    await apiFetch('/api/ops/part-orders', {
      method: 'POST', courseId, previewRole,
      body: JSON.stringify({ machineId: ordMachineId || null, supplierName: ordSupplier, urgency: ordUrgency, notes: ordNotes, items: draftItems }),
    });
    setDraftItems([]); setOrdNotes(''); setOrdSupplier('');
    loadAll();
  };

  const reviewOrder = async (id: string, status: string) => {
    await apiFetch(`/api/ops/part-orders/${id}/review`, {
      method: 'PATCH', courseId, previewRole, body: JSON.stringify({ status }),
    });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="card-editorial p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-base font-extrabold flex items-center gap-2">
          <Wrench className="w-4 h-4 text-[#B8964A]" /> Esplosi Ufficiali da Matricola &amp; Scadenze Costruttore
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {machines.map((m: any) => (
            <div key={m.id} className="p-3 rounded-xl bg-slate-50/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 flex flex-col justify-between gap-2">
              <div>
                <div className="font-extrabold">{m.isAutonomousRobot ? '🤖 ' : ''}{m.name}</div>
                <div className="text-[11px] opacity-75">{m.brand || 'Marca n.d.'} {m.model || ''}</div>
                <div className="text-[11px] font-mono mt-0.5">S/N: <b>{m.serialNumber || 'Non inserito'}</b></div>
              </div>
              <button type="button" onClick={() => openExplodedParts(m)} className="px-2.5 py-1.5 rounded-lg bg-[#0A4A2C] text-white font-bold flex items-center justify-center gap-1.5 text-[11px]">
                {copiedSerial === m.id ? <><Copy className="w-3.5 h-3.5" /> Matricola Copiata!</> : <><ExternalLink className="w-3.5 h-3.5" /> Esplosi Costruttore</>}
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={addSchedule} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-2 border-t border-slate-200/70 dark:border-white/10 text-xs">
          <select required value={schMachineId} onChange={(e) => setSchMachineId(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent font-semibold">
            <option value="">Macchina / Robot...</option>
            {machines.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <input required placeholder="Tagliando costruttore (es. 250h Filtri / Lamette)" value={schTitle} onChange={(e) => setSchTitle(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent" />
          <input type="number" min="10" step="10" value={schInterval} onChange={(e) => setSchInterval(e.target.value)} placeholder="Ore intervallo" className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent font-bold" />
          <input placeholder="Codici ricambio kit costruttore..." value={schParts} onChange={(e) => setSchParts(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent" />
          <button type="submit" className="btn-gold py-2 px-3 rounded-xl font-bold">+ Piano Costruttore</button>
        </form>

        {schedules.length > 0 && (
          <div className="space-y-2 text-xs">
            {schedules.map((s: any) => (
              <div key={s.id} className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${s.isDue ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300' : 'bg-slate-50/70 dark:bg-white/5 border-slate-200/70 dark:border-white/10'}`}>
                <div>
                  <span className="font-extrabold">{s.machine?.name}</span> • <span className="font-bold">{s.title}</span> (ogni {s.intervalHours}h)
                  {s.standardPartsNotes && <div className="text-[11px] opacity-75">Kit ricambi: {s.standardPartsNotes}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[11px] ${s.isDue ? 'bg-amber-500 text-black' : 'bg-emerald-100 text-emerald-800'}`}>
                    {s.remainingHours <= 0 ? `SCADUTO (${Math.abs(s.remainingHours)}h oltre)` : `Mancano ${s.remainingHours}h`}
                  </span>
                  <button type="button" onClick={async () => { await apiFetch(`/api/ops/service-schedules/${s.id}/reset`, { method: 'PATCH', courseId, previewRole }); loadAll(); }} className="px-2.5 py-1 rounded-lg bg-[#0A4A2C] text-white font-bold">
                    Segna Eseguito
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card-editorial p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-base font-extrabold flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-[#0A4A2C]" /> Richiesta Acquisto Ricambi (Con Autorizzazione Direzione)
        </h3>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs">
          <input placeholder="Codice Esploso (es. TCU3456)" value={partCode} onChange={(e) => setPartCode(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent font-mono font-bold" />
          <input placeholder="Descrizione ricambio..." value={partDesc} onChange={(e) => setPartDesc(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent" />
          <input type="number" step="1" min="1" value={partQty} onChange={(e) => setPartQty(e.target.value)} placeholder="Qtà" className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent font-bold" />
          <input type="number" step="0.5" min="0" value={partPrice} onChange={(e) => setPartPrice(e.target.value)} placeholder="Prezzo stima €" className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent" />
          <button type="button" onClick={addDraftItem} className="px-3 py-2 rounded-xl bg-slate-800 text-white font-bold flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Aggiungi Riga</button>
        </div>

        {draftItems.length > 0 && (
          <form onSubmit={submitPartOrder} className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-300 space-y-3 text-xs">
            <div className="space-y-1">
              {draftItems.map((it, idx) => (
                <div key={idx} className="flex justify-between font-semibold">
                  <span><b className="font-mono">{it.partCode}</b> — {it.description} (x{it.quantity})</span>
                  <span>€ {(it.quantity * it.unitPriceEur).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="grid sm:grid-cols-4 gap-2">
              <select value={ordMachineId} onChange={(e) => setOrdMachineId(e.target.value)} className="px-2.5 py-1.5 rounded-lg border bg-white dark:bg-[#0B0F19]">
                <option value="">Macchina (opz.)...</option>
                {machines.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <input placeholder="Concessionario / Fornitore..." value={ordSupplier} onChange={(e) => setOrdSupplier(e.target.value)} className="px-2.5 py-1.5 rounded-lg border bg-white dark:bg-[#0B0F19]" />
              <select value={ordUrgency} onChange={(e) => setOrdUrgency(e.target.value)} className="px-2.5 py-1.5 rounded-lg border bg-white dark:bg-[#0B0F19] font-bold">
                <option value="NORMALE">Urgenza Normale</option>
                <option value="URGENTE">URGENTE (Fermo Macchina)</option>
              </select>
              <button type="submit" className="btn-tria py-1.5 px-3 rounded-lg font-bold">Invia alla Direzione</button>
            </div>
          </form>
        )}

        <div className="space-y-2.5 text-xs">
          {orders.map((o: any) => (
            <div key={o.id} className="p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/5 space-y-2">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <span className="font-extrabold">{o.machine?.name || 'Magazzino Officina'}</span>
                  {o.supplierName && <span className="opacity-75"> • Fornitore: {o.supplierName}</span>}
                  {o.urgency === 'URGENTE' && <span className="ml-2 px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-extrabold">URGENTE</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold">Stima: € {o.totalEstimatedEur?.toFixed(2)}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${o.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : o.status === 'REJECTED' ? 'bg-red-100 text-red-800' : o.status === 'ORDERED' ? 'bg-blue-100 text-blue-800' : o.status === 'RECEIVED' ? 'bg-slate-200 text-slate-800' : 'bg-amber-100 text-amber-900'}`}>
                    {o.status === 'PENDING_APPROVAL' ? 'ATTESA DIREZIONE' : o.status}
                  </span>
                </div>
              </div>
              <div className="text-[11px] opacity-80 space-y-0.5">
                {(o.items || []).map((it: any) => (
                  <div key={it.id}>• <span className="font-mono font-bold">{it.partCode}</span> — {it.description} (x{it.quantity} • €{it.unitPriceEur})</div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {o.status === 'PENDING_APPROVAL' && canApprove && (
                  <>
                    <button type="button" onClick={() => reviewOrder(o.id, 'APPROVED')} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Autorizza Acquisto</button>
                    <button type="button" onClick={() => reviewOrder(o.id, 'REJECTED')} className="px-3 py-1 rounded-lg bg-red-600 text-white font-bold flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Rifiuta</button>
                  </>
                )}
                {o.status === 'APPROVED' && (
                  <button type="button" onClick={() => reviewOrder(o.id, 'ORDERED')} className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold">Segna Ordinato al Fornitore</button>
                )}
                {o.status === 'ORDERED' && (
                  <button type="button" onClick={() => reviewOrder(o.id, 'RECEIVED')} className="px-3 py-1 rounded-lg bg-[#0A4A2C] text-white font-bold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Merce Arrivata</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
