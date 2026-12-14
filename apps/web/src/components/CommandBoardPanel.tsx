import React, { useState, useEffect, useCallback } from 'react';
import { ClipboardCheck,  Play, CheckCircle2, Clock, Plus, Trash2, Calendar, AlertCircle, UserCheck, Bot } from 'lucide-react';
import { AppRole, apiFetch } from '../lib/api';
import { getSectorLabels } from '../lib/sectorLabels';

interface Props {
  courseId: string;
  previewRole: AppRole | '';
  bootstrap: any;
  isOperatorView?: boolean;
  onWorkCompleted?: () => void;
}

export const CommandBoardPanel: React.FC<Props> = ({
  courseId, previewRole, bootstrap, isOperatorView = false, onWorkCompleted,
}) => {
  const labels = getSectorLabels(bootstrap?.sectorType);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [orders, setOrders] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [myEmpId, setMyEmpId] = useState<string | null>(bootstrap?.myEmployee?.id || null);

  const [siteId, setSiteId] = useState('');
  const [empId, setEmpId] = useState('');
  const [areaId, setAreaId] = useState('');
  const [workTypeId, setWorkTypeId] = useState('');
  const [machineId, setMachineId] = useState('');
  const [priority, setPriority] = useState('2');
  const [estMin, setEstMin] = useState('120');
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

  const loadData = useCallback(async () => {
    if (!courseId) return;
    const [wo, lv] = await Promise.all([
      apiFetch(`/api/ops/work-orders?date=${date}`, { courseId, previewRole }),
      apiFetch('/api/ops/leaves', { courseId, previewRole }),
    ]);
    setOrders(wo.orders || []);
    if (wo.myEmployeeId) setMyEmpId(wo.myEmployeeId);
    setLeaves(lv.leaves || []);
  }, [courseId, previewRole, date]);

  useEffect(() => { loadData(); }, [loadData]);

  const createOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empId || !areaId || !workTypeId) return;
    await apiFetch('/api/ops/work-orders', {
      method: 'POST', courseId, previewRole,
      body: JSON.stringify({
        siteId: siteId || null, employeeId: empId, areaId, workTypeId,
        machineId: machineId || null, scheduledDate: date, priority: Number(priority),
        estimatedMinutes: Number(estMin) || 120, notes,
      }),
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

  return (
    <div className="space-y-6">
      <div className="card-editorial p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-white/10 pb-3">
          <h2 className="font-display text-lg font-extrabold flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#0A4A2C]" /> Ordini del Mattino &amp; Squadra
          </h2>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent text-xs font-bold" />
        </div>
        {!isOperatorView && (
          <form onSubmit={createOrder} className="p-4 rounded-2xl bg-slate-50/90 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 grid sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
            <select required value={empId} onChange={(e) => setEmpId(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B0F19] font-semibold">
              <option value="">Operatore...</option>
              {(bootstrap?.employees || []).map((e: any) => <option key={e.id} value={e.id}>{e.fullName}</option>)}
            </select>
            <select required value={areaId} onChange={(e) => setAreaId(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B0F19] font-semibold">
              <option value="">Area / Campo...</option>
              {(bootstrap?.areas || []).map((a: any) => <option key={a.id} value={a.id}>{a.site ? `[${a.site.name}] ` : ""}{a.nameIt}</option>)}
            </select>
            <select required value={workTypeId} onChange={(e) => setWorkTypeId(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B0F19] font-semibold">
              <option value="">Lavorazione...</option>
              {(bootstrap?.workTypes || []).map((w: any) => <option key={w.id} value={w.id}>{w.nameIt}</option>)}
            </select>
            <select value={machineId} onChange={(e) => setMachineId(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B0F19]">
              <option value="">Mezzo (opz.)...</option>
              {(bootstrap?.machines || []).map((m: any) => <option key={m.id} value={m.id}>{m.isAutonomousRobot ? "🤖 " : ""}{m.name}</option>)}
            </select>
            <input type="text" placeholder="Note / Istruzioni..." value={notes} onChange={(e) => setNotes(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B0F19]" />
            <button type="submit" className="btn-tria py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1">
              <Plus className="w-4 h-4" /> Assegna
            </button>
          </form>
        )}
        {orders.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-500">Nessun ordine assegnato per questa data.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {orders.map((ord: any) => (
              <div key={ord.id} className={`p-4 rounded-2xl border space-y-2.5 ${ord.status === 'COMPLETED' ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50' : ord.status === 'IN_PROGRESS' ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-300' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'}`}>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${ord.priority === 1 ? 'bg-red-100 text-red-800' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'}`}>P{ord.priority}</span>
                      {ord.site && <span className="text-[11px] font-bold text-[#B8964A]">{ord.site.name} •</span>}
                      <span className="font-extrabold text-sm">{ord.area?.nameIt}</span>
                      {ord.area?.isRobotCovered && <span className="text-xs text-emerald-600 flex items-center gap-0.5"><Bot className="w-3.5 h-3.5" /> Robot</span>}
                    </div>
                    <div className="text-xs font-semibold opacity-85 mt-0.5">{ord.workType?.nameIt} {ord.machine ? `• ${ord.machine.name}` : ''}</div>
                    {!isOperatorView && <div className="text-[11px] font-bold text-[#0A4A2C] dark:text-emerald-400 mt-0.5">Assegnato a: {ord.employee?.fullName}</div>}
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${ord.status === 'COMPLETED' ? 'bg-emerald-600 text-white' : ord.status === 'IN_PROGRESS' ? 'bg-amber-500 text-black' : ord.status === 'PAUSED' ? 'bg-orange-100 text-orange-800' : 'bg-slate-200 dark:bg-white/10'}`}>
                    {ord.status === 'COMPLETED' ? 'COMPLETATO' : ord.status === 'IN_PROGRESS' ? 'IN CORSO' : ord.status === 'PAUSED' ? 'AUTO-PAUSA' : 'DA FARE'}
                  </span>
                </div>
                {ord.notes && <p className="text-xs bg-black/5 dark:bg-white/5 p-2 rounded-xl italic">{ord.notes}</p>}
                {ord.autoPaused && <p className="text-[11px] text-orange-700 dark:text-orange-300 flex items-center gap-1 font-semibold"><AlertCircle className="w-3.5 h-3.5" /> Auto-pausa sicurezza: conferma le ore effettive.</p>}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] opacity-65 flex items-center gap-1"><Clock className="w-3 h-3" /> Stima: {Math.round((ord.estimatedMinutes / 60) * 10) / 10}h</span>
                  <div className="flex gap-1.5">
                    {(ord.status === 'ASSIGNED' || ord.status === 'PAUSED') && (
                      <button type="button" onClick={() => startOrder(ord.id)} className="px-3 py-1.5 rounded-xl bg-[#0A4A2C] text-white text-xs font-bold flex items-center gap-1">
                        <Play className="w-3.5 h-3.5" /> {ord.status === 'PAUSED' ? 'Riprendi' : 'Inizia'}
                      </button>
                    )}
                    {ord.status !== 'COMPLETED' && (
                      <button type="button" onClick={() => { setCompletingId(ord.id); setConfirmHrs(String(Math.round((ord.estimatedMinutes / 60) * 10) / 10)); }} className="px-3 py-1.5 rounded-xl bg-[#B8964A] text-black text-xs font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completa
                      </button>
                    )}
                    {!isOperatorView && ord.status !== 'COMPLETED' && (
                      <button type="button" onClick={async () => { await apiFetch(`/api/ops/work-orders/${ord.id}`, { method: 'DELETE', courseId, previewRole }); loadData(); }} className="p-1.5 rounded-xl text-red-600 hover:bg-red-50">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {completingId === ord.id && (
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-black/40 space-y-2 text-xs border border-slate-300 dark:border-white/15">
                    <div className="grid grid-cols-2 gap-2">
                      <div><label className="font-bold block mb-0.5">Ore effettive</label><input type="number" step="0.25" value={confirmHrs} onChange={(e) => setConfirmHrs(e.target.value)} className="w-full px-2 py-1.5 rounded-lg border bg-white dark:bg-[#0B0F19] font-bold" /></div>
                      {ord.machine && (<div><label className="font-bold block mb-0.5">Contaore (opz.)</label><input type="number" step="0.5" placeholder="es. 1245.5" value={machineReading} onChange={(e) => setMachineReading(e.target.value)} className="w-full px-2 py-1.5 rounded-lg border bg-white dark:bg-[#0B0F19]" /></div>)}
                    </div>
                    <input type="text" placeholder="Note operatore..." value={opNotes} onChange={(e) => setOpNotes(e.target.value)} className="w-full px-2 py-1.5 rounded-lg border bg-white dark:bg-[#0B0F19]" />
                    <div className="flex justify-end gap-2"><button type="button" onClick={() => setCompletingId(null)} className="px-2.5 py-1 rounded-lg border font-bold">Annulla</button><button type="button" onClick={() => completeOrder(ord)} className="px-3 py-1 rounded-lg bg-[#0A4A2C] text-white font-bold">Conferma</button></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card-editorial p-5 sm:p-6 space-y-4">
        <h3 className="font-display text-base font-extrabold flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#B8964A]" /> Piano Ferie, Permessi &amp; Recupero Banca Ore
        </h3>
        <form onSubmit={submitLeave} className="grid sm:grid-cols-2 lg:grid-cols-6 gap-2 text-xs">
          {!isOperatorView && (
            <select required value={empId} onChange={(e) => setEmpId(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent font-semibold">
              <option value="">Dipendente...</option>
              {(bootstrap?.employees || []).map((e: any) => <option key={e.id} value={e.id}>{e.fullName} ({e.hourBankBalance}h)</option>)}
            </select>
          )}
          <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent font-bold">
            <option value="FERIE">Ferie</option><option value="PERMESSO">Permesso / ROL</option><option value="RECUPERO_ORE">Recupero Banca Ore</option><option value="MALATTIA">Malattia</option>
          </select>
          <input type="date" value={leaveStart} onChange={(e) => setLeaveStart(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent" />
          <input type="date" value={leaveEnd} onChange={(e) => setLeaveEnd(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent" />
          <input type="number" step="0.5" min="0.5" value={leaveHours} onChange={(e) => setLeaveHours(e.target.value)} placeholder="Ore" className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-transparent font-bold" />
          <button type="submit" className="btn-gold py-2 px-3 rounded-xl font-bold">Invia Richiesta</button>
        </form>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {leaves.map((lv: any) => (
            <div key={lv.id} className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 flex flex-wrap justify-between items-center gap-2 text-xs">
              <div>
                <span className="font-bold">{lv.employee?.fullName}</span> • <span className="font-semibold">{lv.type}</span> ({lv.hours}h)
                <span className="opacity-65 ml-2">{String(lv.startDate).slice(0, 10)} → {String(lv.endDate).slice(0, 10)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {lv.status === 'PENDING' && !isOperatorView ? (
                  <>
                    <button type="button" onClick={() => reviewLeave(lv.id, 'APPROVED')} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold">Approva</button>
                    <button type="button" onClick={() => reviewLeave(lv.id, 'REJECTED')} className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold">Rifiuta</button>
                  </>
                ) : (
                  <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] ${lv.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : lv.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                    {lv.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
