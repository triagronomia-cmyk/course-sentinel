import React, { useState } from 'react';
import { Wrench, Plus, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { AppRole, apiFetch } from '../lib/api';

const CATS: Record<string, string> = {
  TAGLIANDO: 'Tagliando Ordinario',
  AFFILATURA: 'Affilatura Lame/Cilindri',
  GUASTO: 'Guasto Meccanico/Idraulico',
  GOMME_BATTERIE: 'Gomme / Batterie',
};

export const WorkshopPanel: React.FC<{
  courseId: string;
  previewRole: AppRole | '';
  fleetStatus: any[];
  maintLogs: any[];
  onReload: () => void;
}> = ({ courseId, previewRole, fleetStatus, maintLogs, onReload }) => {
  const [mId, setMId] = useState('');
  const [cat, setCat] = useState('TAGLIANDO');
  const [hrs, setHrs] = useState('1');
  const [parts, setParts] = useState('');
  const [desc, setDesc] = useState('');
  const [newStatus, setNewStatus] = useState('OPERATIONAL');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mId) return;
    await apiFetch('/api/ops/maintenance', {
      method: 'POST', courseId, previewRole,
      body: JSON.stringify({
        machineId: mId, category: cat, downtimeHrs: Number(hrs),
        partsCostEur: Number(parts) || 0, description: desc, setMachineStatus: newStatus,
      }),
    });
    setDesc(''); setParts(''); setHrs('1'); onReload();
  };

  const toggleStatus = async (m: any) => {
    const order = ['OPERATIONAL', 'MAINTENANCE', 'OUT_OF_SERVICE'];
    const next = order[(order.indexOf(m.status || 'OPERATIONAL') + 1) % order.length];
    await apiFetch(`/api/ops/machines/${m.id}/status`, { method: 'PATCH', courseId, previewRole, body: JSON.stringify({ status: next }) });
    onReload();
  };

  const totalPartsEur = maintLogs.reduce((s, x) => s + (x.partsCostEur || 0), 0);

  return (
    <div className="card-editorial p-6 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-current/10 pb-3">
        <h2 className="font-display tabular-nums text-xl font-bold flex items-center gap-2">
          <Wrench className="w-5 h-5 text-[#B8964A]" /> Officina & Stato Parco Mezzi
        </h2>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#B8964A]/15 text-[#B8964A]">
          Ricambi totali: € {totalPartsEur.toFixed(2)}
        </span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        {fleetStatus.map((m: any) => {
          const st = m.status || 'OPERATIONAL';
          const due = m.remainingToService <= 0;
          const soon = m.remainingToService > 0 && m.remainingToService <= 25;
          return (
            <div key={m.id} className="p-3.5 rounded-xl border border-current/15 bg-current/5 space-y-2">
              <div className="flex justify-between items-start gap-2">
                <div className="font-bold text-sm">{m.name}</div>
                <button onClick={() => toggleStatus(m)} title="Clicca per cambiare stato"
                  className={`px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${st === 'OPERATIONAL' ? 'bg-[#0A4A2C] text-white' : st === 'MAINTENANCE' ? 'bg-amber-500 text-black' : 'bg-red-600 text-white'}`}>
                  {st === 'OPERATIONAL' ? <><CheckCircle className="w-3 h-3" /> Operativa</> : st === 'MAINTENANCE' ? <><AlertTriangle className="w-3 h-3" /> In Officina</> : <><XCircle className="w-3 h-3" /> Ferma</>}
                </button>
              </div>
              <div className="flex justify-between opacity-80">
                <span>Ore totali: <b>{m.totalHours}h</b></span>
                <span className={due ? 'text-red-500 font-bold' : soon ? 'text-amber-500 font-bold' : ''}>
                  Tagliando: {due ? `SCADUTO (${m.remainingToService}h)` : `tra ${m.remainingToService}h`}
                </span>
              </div>
              <div className="flex items-center gap-1.5 pt-1 border-t border-current/10">
                <span className="opacity-60">Soglia tagliando (h):</span>
                <input type="number" defaultValue={m.serviceIntervalHrs || 250}
                  onBlur={async (e) => { await apiFetch(`/api/ops/machines/${m.id}/status`, { method: 'PATCH', courseId, previewRole, body: JSON.stringify({ serviceIntervalHrs: Number(e.target.value) }) }); onReload(); }}
                  className="w-16 px-1.5 py-0.5 rounded border border-current/20 bg-transparent text-right" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 pt-2">
        <form onSubmit={submit} className="p-4 rounded-xl bg-current/5 space-y-3 text-xs">
          <div className="font-bold text-sm">Registra Intervento Officina</div>
          <div className="grid sm:grid-cols-2 gap-2">
            <select required value={mId} onChange={e => setMId(e.target.value)} className="px-2.5 py-2 rounded border border-current/20 bg-transparent">
              <option value="">Macchina...</option>
              {fleetStatus.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <select value={cat} onChange={e => setCat(e.target.value)} className="px-2.5 py-2 rounded border border-current/20 bg-transparent">
              {Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="opacity-70">Ore fermo</label><input type="number" step="0.5" min="0" value={hrs} onChange={e => setHrs(e.target.value)} className="w-full px-2 py-1.5 rounded border border-current/20 bg-transparent mt-0.5" /></div>
            <div><label className="opacity-70">Ricambi (€)</label><input type="number" step="0.5" min="0" placeholder="0" value={parts} onChange={e => setParts(e.target.value)} className="w-full px-2 py-1.5 rounded border border-current/20 bg-transparent mt-0.5" /></div>
            <div><label className="opacity-70">Stato dopo</label><select value={newStatus} onChange={e => setNewStatus(e.target.value)} className="w-full px-2 py-1.5 rounded border border-current/20 bg-transparent mt-0.5"><option value="OPERATIONAL">Operativa</option><option value="MAINTENANCE">In Officina</option><option value="OUT_OF_SERVICE">Fuori Servizio</option></select></div>
          </div>
          <div className="flex gap-2">
            <input required value={desc} onChange={e => setDesc(e.target.value)} placeholder="Descrizione intervento, ricambi sostituiti..." className="flex-1 px-2.5 py-2 rounded border border-current/20 bg-transparent" />
            <button type="submit" className="btn-tria px-4"><Plus className="w-4 h-4" /> Registra</button>
          </div>
        </form>

        <div className="space-y-2 text-xs max-h-64 overflow-y-auto">
          <div className="font-bold text-sm">Storico Interventi</div>
          {maintLogs.map((x: any) => (
            <div key={x.id} className="p-2.5 rounded-lg bg-current/5 flex justify-between items-start gap-2">
              <div>
                <span className="font-bold">{x.machine?.name}</span> • <span className="text-[#B8964A] font-semibold">{CATS[x.category] || x.category}</span>
                <div className="opacity-80 mt-0.5">{x.description}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-bold">{x.downtimeHrs}h fermo</div>
                {x.partsCostEur > 0 && <div className="text-[#0A4A2C] font-bold">€ {x.partsCostEur}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
