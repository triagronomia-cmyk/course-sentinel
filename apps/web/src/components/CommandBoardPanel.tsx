import React, { useEffect, useState } from 'react';
import { ClipboardCheck, Play, CheckCircle2, Plus, Calendar, Clock, Bot, AlertTriangle } from 'lucide-react';
import { apiFetch, AppRole } from '../lib/api';

interface Props {
  courseId: string;
  previewRole: AppRole | '';
  bootstrap: any;
  isOperatorView?: boolean;
  onWorkCompleted?: () => void;
}

export const CommandBoardPanel: React.FC<Props> = ({ courseId, previewRole, bootstrap, isOperatorView: forceOp, onWorkCompleted }) => {
  const [subTab, setSubTab] = useState<'orders' | 'leaves'>('orders');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [orders, setOrders] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);

  const myEmpId = bootstrap?.employee?.id || '';
  const isOperatorView = Boolean(forceOp) || previewRole === 'GREENKEEPER' || (!previewRole && Boolean(myEmpId));

  const [empId, setEmpId] = useState('');
  const [areaId, setAreaId] = useState('');
  const [workTypeId, setWorkTypeId] = useState('');
  const [machineId, setMachineId] = useState('');
  const [notes, setNotes] = useState('');

  const [completingId, setCompletingId] = useState<string | null>(null);
  const [confirmHrs, setConfirmHrs] = useState('');
  const [machineReading, setMachineReading] = useState('');
  const [opNotes, setOpNotes] = useState('');

  const [leaveType, setLeaveType] = useState('FERIE');
  const [leaveStart, setLeaveStart] = useState(() => new Date().toISOString().slice(0, 10));
  const [leaveEnd, setLeaveEnd] = useState(() => new Date().toISOString().slice(0, 10));
  const [leaveHours, setLeaveHours] = useState('8');
  const [leaveNotes, setLeaveNotes] = useState('');

  const loadData = async () => {
    try {
      const [oRes, lRes] = await Promise.all([
        apiFetch(`/api/ops/work-orders?date=${date}`, { courseId, previewRole }),
        apiFetch('/api/ops/leaves', { courseId, previewRole }),
      ]);
      setOrders(oRes.orders || []);
      setLeaves(lRes.leaves || []);
    } catch {}
  };

  useEffect(() => { loadData(); }, [courseId, date, previewRole]);

  const createOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empId || !areaId || !workTypeId) return;
    await apiFetch('/api/ops/work-orders', {
      method: 'POST', courseId, previewRole,
      body: JSON.stringify({ employeeId: empId, areaId, workTypeId, machineId: machineId || undefined, scheduledDate: date, notes }),
    });
    setNotes('');
    loadData();
  };

  const startOrder = async (id: string) => {
    await apiFetch(`/api/ops/work-orders/${id}/start`, { method: 'PATCH', courseId, previewRole });
    loadData();
  };

  const completeOrder = async (ord: any) => {
    await apiFetch(`/api/ops/work-orders/${ord.id}/complete`, {
      method: 'PATCH', courseId, previewRole,
      body: JSON.stringify({
        confirmedHours: Number(confirmHrs) || undefined,
        machineHoursReading: Number(machineReading) || undefined,
        operatorNotes: opNotes,
      }),
    });
    setCompletingId(null); setConfirmHrs(''); setMachineReading(''); setOpNotes('');
    loadData();
    onWorkCompleted?.();
  };

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/ops/leaves', {
      method: 'POST', courseId, previewRole,
      body: JSON.stringify({
        employeeId: isOperatorView ? myEmpId : (empId || myEmpId),
        type: leaveType, startDate: leaveStart, endDate: leaveEnd,
        hours: Number(leaveHours) || 8, notes: leaveNotes,
      }),
    });
    setLeaveNotes('');
    loadData();
  };

  const reviewLeave = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    await apiFetch(`/api/ops/leaves/${id}/review`, {
      method: 'PATCH', courseId, previewRole, body: JSON.stringify({ status }),
    });
    loadData();
  };

  const pendingLeavesCount = leaves.filter((l: any) => l.status === 'PENDING').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 dark:bg-[#111827]/95 p-2 rounded-2xl border border-slate-200/80 dark:border-white/10">
        <div className="flex gap-1.5 w-full sm:w-auto">
          <button type="button" onClick={() => setSubTab('orders')} className={`flex-1 sm:flex-initial min-h-[38px] px-2.5 sm:px-4 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold whitespace-nowrap flex items-center justify-center gap-2 transition ${subTab === 'orders' ? 'bg-[#0A4A2C] text-white shadow-xs' : 'hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200'}`}>
            <ClipboardCheck className="w-4 h-4" /><span>Ordini</span>
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${subTab === 'orders' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-white/10'}`}>{orders.length}</span>
          </button>
          <button type="button" onClick={() => setSubTab('leaves')} className={`flex-1 sm:flex-initial min-h-[38px] px-2.5 sm:px-4 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold whitespace-nowrap flex items-center justify-center gap-2 transition ${subTab === 'leaves' ? 'bg-[#0A4A2C] text-white shadow-xs' : 'hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200'}`}>
            <Calendar className="w-4 h-4" /><span>Ferie &amp; Ore</span>
            {pendingLeavesCount > 0 && <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500 text-white font-black">{pendingLeavesCount}</span>}
          </button>
        </div>
        {subTab === 'orders' && <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full sm:w-auto min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent text-xs font-bold" />}
      </div>

      {subTab === 'orders' && (
        <div className="card-editorial p-4 sm:p-6 space-y-4">
          {!isOperatorView && (
            <form onSubmit={createOrder} className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-2.5 text-xs">
              <select required value={empId} onChange={(e) => setEmpId(e.target.value)} className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B0F19] font-semibold">
                <option value="">Operatore...</option>
                {(bootstrap?.employees || []).map((e: any) => <option key={e.id} value={e.id}>{e.fullName}</option>)}
              </select>
              <select required value={areaId} onChange={(e) => setAreaId(e.target.value)} className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B0F19] font-semibold">
                <option value="">Area / Campo...</option>
                {(bootstrap?.areas || []).map((a: any) => <option key={a.id} value={a.id}>{a.site ? `[${a.site.name}] ` : ''}{a.nameIt}</option>)}
              </select>
              <select required value={workTypeId} onChange={(e) => setWorkTypeId(e.target.value)} className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B0F19] font-semibold">
                <option value="">Lavorazione...</option>
                {(bootstrap?.workTypes || []).map((w: any) => <option key={w.id} value={w.id}>{w.nameIt}</option>)}
              </select>
              <select value={machineId} onChange={(e) => setMachineId(e.target.value)} className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B0F19]">
                <option value="">Mezzo (opz.)...</option>
                {(bootstrap?.machines || []).map((m: any) => <option key={m.id} value={m.id}>{m.isAutonomousRobot ? '🤖 ' : ''}{m.name}</option>)}
              </select>
              <input type="text" placeholder="Note / Istruzioni..." value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B0F19]" />
              <button type="submit" className="btn-tria min-h-[42px] py-2 px-4 rounded-xl font-bold flex items-center justify-center gap-1.5"><Plus className="w-4 h-4" /> Assegna</button>
            </form>
          )}
          {orders.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">Nessun ordine assegnato per questa data.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {orders.map((ord: any) => (
                <div key={ord.id} className={`p-4 rounded-2xl border space-y-3 ${ord.status === 'COMPLETED' ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40' : ord.status === 'IN_PROGRESS' ? 'bg-amber-50/60 dark:bg-amber-950/25 border-amber-300' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'}`}>
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold uppercase text-slate-500 truncate">{ord.employee?.fullName} {ord.site ? `• ${ord.site.name}` : ''}</div>
                      <div className="font-display font-extrabold text-sm sm:text-base mt-0.5 break-words">{ord.area?.nameIt} — {ord.workType?.nameIt}</div>
                      {ord.machine && <div className="text-xs font-semibold text-[#0A4A2C] dark:text-emerald-300 flex items-center gap-1 mt-1">{ord.machine.isAutonomousRobot && <Bot className="w-3.5 h-3.5" />} {ord.machine.name}</div>}
                    </div>
                    <span className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${ord.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : ord.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'}`}>{ord.status === 'COMPLETED' ? 'Completato' : ord.status === 'IN_PROGRESS' ? 'In Corso' : 'Da Fare'}</span>
                  </div>
                  {ord.notes && <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-black/20 px-3 py-2 rounded-xl break-words">{ord.notes}</p>}
                  {ord.autoPausedNote && <p className="text-[11px] text-amber-700 flex items-center gap-1 font-semibold"><AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {ord.autoPausedNote}</p>}
                  {ord.status !== 'COMPLETED' && completingId !== ord.id && (
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      {ord.status === 'PENDING' && <button type="button" onClick={() => startOrder(ord.id)} className="flex-1 min-h-[42px] py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"><Play className="w-3.5 h-3.5" /> Inizia Lavoro</button>}
                      <button type="button" onClick={() => { setCompletingId(ord.id); setConfirmHrs(ord.estimatedMinutes ? String((ord.estimatedMinutes / 60).toFixed(2)) : '2'); }} className="flex-1 min-h-[42px] py-2 px-3 rounded-xl bg-[#0A4A2C] hover:bg-emerald-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Completa</button>
                    </div>
                  )}
                  {completingId === ord.id && (
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-black/40 space-y-2 text-xs border border-slate-300 dark:border-white/15">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div><label className="font-bold flex items-center gap-1 mb-0.5"><Clock className="w-3 h-3" /> Ore effettive</label><input type="number" step="0.25" value={confirmHrs} onChange={(e) => setConfirmHrs(e.target.value)} className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg border bg-white dark:bg-[#0B0F19] font-bold" /></div>
                        {ord.machine && <div><label className="font-bold block mb-0.5">Contaore (opz.)</label><input type="number" step="0.5" placeholder="es. 1245.5" value={machineReading} onChange={(e) => setMachineReading(e.target.value)} className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg border bg-white dark:bg-[#0B0F19]" /></div>}
                      </div>
                      <input type="text" placeholder="Note operatore..." value={opNotes} onChange={(e) => setOpNotes(e.target.value)} className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg border bg-white dark:bg-[#0B0F19]" />
                      <div className="flex justify-end gap-2"><button type="button" onClick={() => setCompletingId(null)} className="min-h-[38px] px-3 py-1.5 rounded-lg border font-bold">Annulla</button><button type="button" onClick={() => completeOrder(ord)} className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#0A4A2C] text-white font-bold">Conferma</button></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'leaves' && (
        <div className="card-editorial p-4 sm:p-6 space-y-4">
          <h3 className="font-display text-base font-extrabold flex items-center gap-2"><Calendar className="w-4 h-4 text-[#B8964A]" /> Piano Ferie, Permessi &amp; Recupero Banca Ore</h3>
          <form onSubmit={submitLeave} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
            {!isOperatorView && <select required value={empId} onChange={(e) => setEmpId(e.target.value)} className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent font-semibold"><option value="">Dipendente...</option>{(bootstrap?.employees || []).map((e: any) => <option key={e.id} value={e.id}>{e.fullName} ({e.hourBankBalance}h)</option>)}</select>}
            <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent font-semibold"><option value="FERIE">Ferie</option><option value="PERMESSO">Permesso / ROL</option><option value="RECUPERO_ORE">Recupero Banca Ore</option><option value="MALATTIA">Malattia</option></select>
            <input type="date" value={leaveStart} onChange={(e) => setLeaveStart(e.target.value)} className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent" />
            <input type="date" value={leaveEnd} onChange={(e) => setLeaveEnd(e.target.value)} className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent" />
            <input type="number" step="0.5" min="0.5" placeholder="Ore" value={leaveHours} onChange={(e) => setLeaveHours(e.target.value)} className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent font-bold" />
            <button type="submit" className="btn-tria min-h-[42px] py-2 px-4 rounded-xl font-bold">Invia Richiesta</button>
          </form>
          <div className="space-y-2 text-xs">
            {leaves.length === 0 ? <div className="text-center py-6 text-slate-500">Nessuna richiesta ferie o permesso registrata.</div> : leaves.map((lv: any) => (
              <div key={lv.id} className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div><b>{lv.employee?.fullName}</b> • <span className="font-semibold text-[#0A4A2C] dark:text-emerald-300">{lv.type}</span> ({lv.hours}h) • <span className="opacity-70">{String(lv.startDate).slice(0, 10)} → {String(lv.endDate).slice(0, 10)}</span>{lv.notes && <div className="text-[11px] opacity-75 mt-0.5">{lv.notes}</div>}</div>
                <div className="flex items-center gap-2 self-end sm:self-center">
                  {lv.status === 'PENDING' && !isOperatorView ? <><button type="button" onClick={() => reviewLeave(lv.id, 'APPROVED')} className="min-h-[36px] px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold">Approva</button><button type="button" onClick={() => reviewLeave(lv.id, 'REJECTED')} className="min-h-[36px] px-3 py-1 rounded-lg bg-red-600 text-white font-bold">Rifiuta</button></> : <span className={`px-2.5 py-1 rounded-full font-extrabold text-[10px] ${lv.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : lv.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>{lv.status}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
