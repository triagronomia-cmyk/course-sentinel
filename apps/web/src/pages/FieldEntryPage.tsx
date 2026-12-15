import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, Fuel, Package, ClipboardList, Bot } from 'lucide-react';
import { AppRole, apiFetch } from '../lib/api';
import { WalkieTalkieInput } from '../components/WalkieTalkieInput';
import { CommandBoardPanel } from '../components/CommandBoardPanel';
import { getSectorLabels } from '../lib/sectorLabels';

interface Props {
  courseId: string; courseName?: string; userName?: string; previewRole: AppRole | ''; bootstrap: any; logs: any[]; onSaved: () => void;
}

export const FieldEntryPage: React.FC<Props> = ({ courseId, courseName, userName, previewRole, bootstrap, logs, onSaved }) => {
  const { t, i18n } = useTranslation();
  const labels = getSectorLabels(bootstrap?.sectorType);
  const myEmp = bootstrap?.myEmployee;

  const [employeeId, setEmployeeId] = useState(myEmp?.id || bootstrap?.employees?.[0]?.id || '');
  const [siteId, setSiteId] = useState('');
  const [areaId, setAreaId] = useState('');
  const [workTypeId, setWorkTypeId] = useState('');
  const [machineId, setMachineId] = useState('');
  const [attachmentId, setAttachmentId] = useState('');
  const [hoursWorked, setHoursWorked] = useState('1');
  const [fuelType, setFuelType] = useState('NESSUNO');
  const [fuelLiters, setFuelLiters] = useState('');
  const [productId, setProductId] = useState('');
  const [productQty, setProductQty] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [voiceMaint, setVoiceMaint] = useState<any>(null);

  useEffect(() => {
    if (bootstrap?.myEmployee?.id) {
      setEmployeeId(bootstrap.myEmployee.id);
    } else if (!employeeId && bootstrap?.employees?.[0]?.id) {
      setEmployeeId(bootstrap.employees[0].id);
    }
  }, [bootstrap, employeeId]);

  const labelByLang = (item: any) =>
    !item ? '' : i18n.language === 'en' ? item.nameEn || item.nameIt : i18n.language === 'fr' ? item.nameFr || item.nameIt : item.nameIt;

  const filteredAreas = useMemo(() => {
    const all = bootstrap?.areas || [];
    return siteId ? all.filter((a: any) => a.siteId === siteId) : all;
  }, [bootstrap, siteId]);

  const allowedWorkTypes = useMemo(() => {
    if (!bootstrap) return [];
    if (!areaId) return bootstrap.workTypes || [];
    const ids = new Set((bootstrap.matrices?.workArea || []).filter((r: any) => r.areaId === areaId).map((r: any) => r.workTypeId));
    return ids.size > 0 ? (bootstrap.workTypes || []).filter((w: any) => ids.has(w.id)) : (bootstrap.workTypes || []);
  }, [bootstrap, areaId]);

  const allowedMachines = useMemo(() => {
    if (!bootstrap) return [];
    let list = bootstrap.machines || [];
    if (areaId) {
      const mIds = new Set((bootstrap.matrices?.machineArea || []).filter((r: any) => r.areaId === areaId).map((r: any) => r.machineId));
      if (mIds.size > 0) list = list.filter((m: any) => mIds.has(m.id));
    }
    if (workTypeId) {
      const wIds = new Set((bootstrap.matrices?.workMachine || []).filter((r: any) => r.workTypeId === workTypeId).map((r: any) => r.machineId));
      if (wIds.size > 0) list = list.filter((m: any) => wIds.has(m.id));
    }
    return list;
  }, [bootstrap, areaId, workTypeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setFeedback(null);
    try {
      const res = await apiFetch('/api/ops/worklogs', {
        method: 'POST', courseId, previewRole,
        body: JSON.stringify({
          employeeId, areaId, workTypeId,
          machineId: machineId || null, attachmentId: attachmentId || null, productId: productId || null,
          hoursWorked: Number(hoursWorked) || 0, fuelType, fuelLiters: Number(fuelLiters) || 0, productQty: Number(productQty) || 0,
        }),
      });
      setFeedback({ ok: true, text: `#${res.progressiveNo} OK` });
      setFuelLiters(''); setProductQty(''); onSaved();
    } catch (err: any) {
      setFeedback({ ok: false, text: err.code || 'ERROR' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!bootstrap) return null;

  return (
    <div className="space-y-3 sm:space-y-5 pb-10">
      <div className="text-center pt-1 space-y-1">
        <h1 className="font-display text-lg sm:text-2xl font-extrabold tracking-tight">{courseName || ""}</h1>
        {(myEmp?.fullName || userName) && (
          <p className="text-sm font-semibold text-[#0A4A2C] dark:text-emerald-400">
            Buongiorno, {myEmp?.fullName || userName} {myEmp ? `• ${labels.operator} Riconosciuto` : ''}
          </p>
        )}
      </div>

      <CommandBoardPanel courseId={courseId} previewRole={previewRole} bootstrap={bootstrap} isOperatorView={true} onWorkCompleted={onSaved} />

      <div className="grid lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-transparent p-4 sm:p-6 rounded-2xl sm:rounded-3xl space-y-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Registrazione Lavoro Extra / Fuori Ordine</div>
          {feedback && (<div className="flex justify-end"><span className={`px-3.5 py-1 rounded-full text-xs font-bold border ${feedback.ok ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : 'bg-red-100 text-red-800 border-red-300'}`}>{feedback.text}</span></div>)}
          <WalkieTalkieInput bootstrap={bootstrap} lang={i18n.language} onClear={() => {
            if (!myEmp) setEmployeeId('');
            setAreaId(''); setWorkTypeId(''); setMachineId(''); setAttachmentId(''); setHoursWorked('1'); setFuelType('NESSUNO'); setFuelLiters(''); setProductId(''); setProductQty(''); setVoiceMaint(null); setFeedback(null);
          }} onParsed={(d) => {
            if (d.employeeId && !myEmp) setEmployeeId(d.employeeId);
            if (d.areaId) setAreaId(d.areaId);
            if (d.workTypeId) setWorkTypeId(d.workTypeId);
            if (d.machineId) setMachineId(d.machineId);
            if (d.attachmentId) setAttachmentId(d.attachmentId);
            if (d.hoursWorked) setHoursWorked(d.hoursWorked);
            if (d.fuelType) setFuelType(d.fuelType);
            if (d.fuelLiters) setFuelLiters(d.fuelLiters);
            if (d.productId) setProductId(d.productId);
            if (d.productQty) setProductQty(d.productQty);
            if (d.isMaintenance && d.machineId) { setVoiceMaint(d); setFeedback({ ok: true, text: 'OFFICINA RILEVATA' }); }
            else { setVoiceMaint(null); setFeedback({ ok: true, text: 'VOCE OK' }); }
          }} />

          {voiceMaint && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300/80 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span>🔧 <b>Officina ({voiceMaint.maintCategory})</b>: {(bootstrap?.machines || []).find((m: any) => m.id === voiceMaint.machineId)?.name} • {voiceMaint.hoursWorked || 1}h</span>
              <div className="flex gap-1.5">
                <button type="button" onClick={async () => {
                  await apiFetch('/api/ops/maintenance', { method: 'POST', courseId, previewRole, body: JSON.stringify({ machineId: voiceMaint.machineId, category: voiceMaint.maintCategory, downtimeHrs: Number(voiceMaint.hoursWorked) || 1, partsCostEur: Number(voiceMaint.partsCostEur) || 0, description: voiceMaint.rawText || 'Intervento vocale', setMachineStatus: 'OPERATIONAL' }) });
                  setVoiceMaint(null); setFeedback({ ok: true, text: 'SALVATO IN OFFICINA' }); onSaved();
                }} className="px-3 py-1.5 rounded-xl bg-amber-500 text-black font-bold">Salva in Officina</button>
                <button type="button" onClick={() => setVoiceMaint(null)} className="px-2.5 py-1.5 rounded-xl border border-amber-400 font-bold">✕</button>
              </div>
            </div>
          )}

          {!myEmp && (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">1. {labels.operator}</label>
              <select required value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl box-3d font-semibold text-sm">
                <option value="">Seleziona {labels.operator.toLowerCase()}...</option>
                {(bootstrap?.employees || []).map((emp: any) => (<option key={emp.id} value={emp.id}>{emp.fullName}</option>))}
              </select>
            </div>
          )}

          {(bootstrap?.sites || []).length > 0 && (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{labels.site}</label>
              <select value={siteId} onChange={(e) => { setSiteId(e.target.value); setAreaId(''); }} className="w-full px-3.5 py-2.5 rounded-xl box-3d font-semibold text-sm">
                <option value="">Tutti i {labels.sites}</option>
                {(bootstrap?.sites || []).map((s: any) => (<option key={s.id} value={s.id}>{s.name}</option>))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">2. {labels.area}</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {filteredAreas.map((a: any) => (
                <button type="button" key={a.id} onClick={() => { setAreaId(a.id); setWorkTypeId(''); setMachineId(''); }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1 ${areaId === a.id ? 'bg-[#0A4A2C] text-white border-[#0A4A2C] shadow-xs' : 'box-3d hover:border-[#0A4A2C]/40'}`}>
                  <span>{labelByLang(a)}</span>
                  {a.isRobotCovered && <Bot className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">3. Lavorazione</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {allowedWorkTypes.map((w: any) => (
                <button type="button" key={w.id} onClick={() => { setWorkTypeId(w.id); setMachineId(''); }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${workTypeId === w.id ? 'bg-[#0A4A2C] text-white border-[#0A4A2C]' : 'box-3d hover:border-[#0A4A2C]/40'}`}>
                  {labelByLang(w)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Macchina / Robot (opzionale)</label>
              <select value={machineId} onChange={(e) => setMachineId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl box-3d text-sm">
                <option value="">-- Nessuna macchina --</option>
                {allowedMachines.map((m: any) => <option key={m.id} value={m.id}>{m.isAutonomousRobot ? '🤖 ' : ''}{m.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Attrezzo (opzionale)</label>
              <select value={attachmentId} onChange={(e) => setAttachmentId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl box-3d text-sm">
                <option value="">-- Nessun attrezzo --</option>
                {(bootstrap?.attachments || []).map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 mb-1"><Clock className="w-3 h-3" /> Ore</label>
              <input type="number" step="0.25" min="0" required value={hoursWorked} onChange={(e) => setHoursWorked(e.target.value)} className="w-full px-3 py-2.5 rounded-xl box-3d font-bold text-sm" />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 mb-1"><Fuel className="w-3 h-3" /> Carburante</label>
              <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} className="w-full px-2.5 py-2.5 rounded-xl box-3d text-sm">
                <option value="NESSUNO">No</option><option value="GASOLIO">Gasolio</option><option value="BENZINA">Benzina</option><option value="MISCELA">Miscela</option><option value="ELETTRICO">Elettrico</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Litri</label>
              <input type="number" step="0.5" min="0" disabled={fuelType === 'NESSUNO' || fuelType === 'ELETTRICO'} value={fuelLiters} onChange={(e) => setFuelLiters(e.target.value)} className="w-full px-3 py-2.5 rounded-xl box-3d text-sm disabled:opacity-40" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 mb-1"><Package className="w-3 h-3" /> Prodotto Magazzino</label>
              <select value={productId} onChange={(e) => setProductId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl box-3d text-sm">
                <option value="">-- Nessun prodotto --</option>
                {(bootstrap?.products || []).map((p: any) => <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Qtà</label>
              <input type="number" step="0.01" min="0" disabled={!productId} value={productQty} onChange={(e) => setProductQty(e.target.value)} className="w-full px-3 py-2.5 rounded-xl box-3d text-sm disabled:opacity-40" />
            </div>
          </div>

          <button type="submit" disabled={submitting || !employeeId || !areaId || !workTypeId} className="btn-tria w-full py-3.5 text-sm font-bold rounded-2xl">
            <CheckCircle2 className="w-5 h-5" /> {t('app.saveWork')}
          </button>
        </form>

        <div className="box-3d p-6 rounded-3xl space-y-3 h-fit">
          <h3 className="font-display text-lg font-extrabold flex items-center gap-2 border-b border-slate-200/80 dark:border-white/10 pb-3">
            <ClipboardList className="w-4 h-4 text-[#B8964A]" /> Ultimi Lavori Registrati
          </h3>
          <div className="space-y-2.5 max-h-[540px] overflow-y-auto">
            {(logs || []).slice(0, 15).map((l: any) => (
              <div key={l.id} className="p-3 rounded-2xl bg-slate-50/80 dark:bg-white/5 border-l-4 border-l-[#0A4A2C] text-xs space-y-1">
                <div className="flex justify-between font-bold"><span>#{l.progressiveNo} • {labelByLang(l.area)}</span><span className="text-[#0A4A2C] dark:text-emerald-300">{l.hoursWorked}h</span></div>
                <div className="opacity-80">{labelByLang(l.workType)} {l.machine ? `(${l.machine.name})` : ''}</div>
                <div className="text-[11px] opacity-60">{l.employee?.fullName} • {String(l.performedAt).slice(0, 10)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
