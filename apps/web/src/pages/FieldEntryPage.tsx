import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Wrench, Clock, Fuel, Package } from 'lucide-react';
import { AppRole, apiFetch } from '../lib/api';

interface Props {
  courseId: string;
  previewRole: AppRole | '';
  bootstrap: any;
  logs: any[];
  onSaved: () => void;
}

export const FieldEntryPage: React.FC<Props> = ({ courseId, previewRole, bootstrap, logs, onSaved }) => {
  const { t, i18n } = useTranslation();
  const [employeeId, setEmployeeId] = useState(bootstrap?.employees?.[0]?.id || '');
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

  const labelByLang = (item: any) =>
    !item ? '' : i18n.language === 'en' ? item.nameEn || item.nameIt : i18n.language === 'fr' ? item.nameFr || item.nameIt : item.nameIt;

  const allowedWorkTypes = useMemo(() => {
    if (!bootstrap) return [];
    if (!areaId) return bootstrap.workTypes;
    const ids = new Set(bootstrap.matrices.workArea.filter((r: any) => r.areaId === areaId).map((r: any) => r.workTypeId));
    return ids.size > 0 ? bootstrap.workTypes.filter((w: any) => ids.has(w.id)) : bootstrap.workTypes;
  }, [bootstrap, areaId]);

  const allowedMachines = useMemo(() => {
    if (!bootstrap) return [];
    let list = bootstrap.machines;
    if (areaId) {
      const mIds = new Set(bootstrap.matrices.machineArea.filter((r: any) => r.areaId === areaId).map((r: any) => r.machineId));
      if (mIds.size > 0) list = list.filter((m: any) => mIds.has(m.id));
    }
    if (workTypeId) {
      const wIds = new Set(bootstrap.matrices.workMachine.filter((r: any) => r.workTypeId === workTypeId).map((r: any) => r.machineId));
      if (wIds.size > 0) list = list.filter((m: any) => wIds.has(m.id));
    }
    return list;
  }, [bootstrap, areaId, workTypeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiFetch('/api/ops/worklogs', {
        method: 'POST',
        courseId,
        previewRole,
        body: JSON.stringify({
          employeeId,
          areaId,
          workTypeId,
          machineId: machineId || null,
          attachmentId: attachmentId || null,
          productId: productId || null,
          hoursWorked: Number(hoursWorked) || 0,
          fuelType,
          fuelLiters: Number(fuelLiters) || 0,
          productQty: Number(productQty) || 0,
        }),
      });
      setFeedback({ ok: true, text: `#${res.progressiveNo} OK` });
      setFuelLiters('');
      setProductQty('');
      onSaved();
    } catch (err: any) {
      setFeedback({ ok: false, text: err.code || 'ERROR' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!bootstrap) return null;

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <form onSubmit={handleSubmit} className="lg:col-span-2 card-editorial p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-current/10 pb-3">
          <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
            <Wrench className="w-5 h-5 text-[#11550b]" /> {t('app.fieldEntry')}
          </h2>
          {feedback && (
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${feedback.ok ? 'bg-[#11550b] text-white' : 'bg-red-600 text-white'}`}>
              {feedback.text}
            </span>
          )}
        </div>

        <select required value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="w-full px-3 py-3 rounded-xl bg-transparent border border-current/20 font-medium">
          <option value="">1. Operatore...</option>
          {bootstrap.employees.map((emp: any) => (
            <option key={emp.id} value={emp.id}>{emp.fullName}</option>
          ))}
        </select>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {bootstrap.areas.map((a: any) => (
            <button type="button" key={a.id} onClick={() => { setAreaId(a.id); setWorkTypeId(''); setMachineId(''); }}
              className={`py-3 px-2 rounded-xl text-sm font-semibold border transition ${areaId === a.id ? 'bg-[#11550b] text-white border-[#11550b]' : 'border-current/15'}`}>
              {labelByLang(a)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {allowedWorkTypes.map((w: any) => (
            <button type="button" key={w.id} onClick={() => { setWorkTypeId(w.id); setMachineId(''); }}
              className={`py-3 px-2 rounded-xl text-xs font-semibold border transition ${workTypeId === w.id ? 'bg-[#b09e3e] text-[#0b0f0d] border-[#b09e3e]' : 'border-current/15'}`}>
              {labelByLang(w)}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <select value={machineId} onChange={(e) => setMachineId(e.target.value)} className="w-full px-3 py-3 rounded-xl bg-transparent border border-current/20 text-sm">
            <option value="">Macchina (opzionale)</option>
            {allowedMachines.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select value={attachmentId} onChange={(e) => setAttachmentId(e.target.value)} className="w-full px-3 py-3 rounded-xl bg-transparent border border-current/20 text-sm">
            <option value="">Attrezzo (opzionale)</option>
            {bootstrap.attachments.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-bold opacity-70 flex items-center gap-1"><Clock className="w-3 h-3" /> Ore</label>
            <input type="number" step="0.25" min="0" required value={hoursWorked} onChange={(e) => setHoursWorked(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-transparent border border-current/20 font-bold" />
          </div>
          <div>
            <label className="text-xs font-bold opacity-70 flex items-center gap-1"><Fuel className="w-3 h-3" /> Carburante</label>
            <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} className="w-full px-2 py-2.5 rounded-xl bg-transparent border border-current/20 text-sm">
              <option value="NESSUNO">No</option>
              <option value="GASOLIO">Gasolio</option>
              <option value="BENZINA">Benzina</option>
              <option value="MISCELA">Miscela</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold opacity-70">Litri</label>
            <input type="number" step="0.5" min="0" disabled={fuelType === 'NESSUNO'} value={fuelLiters} onChange={(e) => setFuelLiters(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-transparent border border-current/20" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="text-xs font-bold opacity-70 flex items-center gap-1"><Package className="w-3 h-3" /> Prodotto</label>
            <select value={productId} onChange={(e) => setProductId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-transparent border border-current/20 text-sm">
              <option value="">-- Nessun prodotto --</option>
              {bootstrap.products.map((p: any) => <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold opacity-70">Qtà</label>
            <input type="number" step="0.01" min="0" disabled={!productId} value={productQty} onChange={(e) => setProductQty(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-transparent border border-current/20" />
          </div>
        </div>

        <button type="submit" disabled={submitting || !employeeId || !areaId || !workTypeId} className="btn-tria w-full py-4 text-base font-bold rounded-xl">
          <CheckCircle2 className="w-5 h-5" /> {t('app.saveWork')}
        </button>
      </form>

      <div className="card-editorial p-5 space-y-3 h-fit">
        <h3 className="font-serif text-lg font-bold border-b border-current/10 pb-2">Ultimi Inserimenti</h3>
        <div className="space-y-2 max-h-[500px] overflow-y-auto">
          {logs.slice(0, 12).map((l: any) => (
            <div key={l.id} className="p-3 rounded-lg bg-[#f6f5f0] dark:bg-white/5 text-xs space-y-1">
              <div className="flex justify-between font-bold">
                <span>#{l.progressiveNo} · {labelByLang(l.area)}</span>
                <span className="text-[#11550b]">{l.hoursWorked} h</span>
              </div>
              <div>{labelByLang(l.workType)}</div>
              <div className="opacity-65">{l.employee?.fullName} {l.machine ? `· ${l.machine.name}` : ''}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
