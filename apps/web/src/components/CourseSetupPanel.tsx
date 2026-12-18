import React, { useEffect, useState } from 'react';
import { Trash2, Plus, Settings, X } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { SprinklerCalculator } from './SprinklerCalculator';

export const CourseSetupPanel: React.FC<{ courseId: string; onClose: () => void }> = ({ courseId, onClose }) => {
  const [course, setCourse] = useState<any>(null);
  const [tab, setTab] = useState<'areas' | 'fleet' | 'team' | 'stock' | 'irrig' | 'lookups' | 'users'>('areas');
  const [f, setF] = useState<any>({});

  const load = async () => {
    const res = await apiFetch(`/api/admin/courses/${courseId}/setup`);
    setCourse(res.course);
    if (res.course?.irrigationConfig) setF((p: any) => ({ ...p, ...res.course.irrigationConfig }));
  };
  useEffect(() => { load(); }, [courseId]);

  const addItem = async (kind: string, data: any) => {
    await apiFetch(`/api/admin/courses/${courseId}/items`, { method: 'POST', body: JSON.stringify({ kind, data }) });
    setF(course?.irrigationConfig || {}); load();
  };
  const delItem = async (kind: string, itemId: string) => {
    if (!confirm('Eliminare?')) return;
    await apiFetch(`/api/admin/courses/${courseId}/items/${kind}/${itemId}`, { method: 'DELETE' });
    load();
  };
  const toggleLookup = async (payload: any) => {
    await apiFetch(`/api/admin/courses/${courseId}/lookups/toggle`, { method: 'POST', body: JSON.stringify(payload) });
    load();
  };

  if (!course) return <div className="card-editorial p-6 text-sm">Caricamento...</div>;

  const sectorPlaceholders: Record<string, { site: string; client: string; area: string; m2: string; work: string }> = {
    GOLF: { site: "Percorso 18 Buche / Club House", client: "Circolo Golf", area: "Green Buca 1", m2: "550", work: "Taglio elicoidale Green" },
    CALCIO: { site: "Stadio / Centro Sportivo", client: "Società Calcistica", area: "Campo 1 - Erba Naturale", m2: "7140", work: "Taglio strisce pre-partita" },
    VERDE_PUBBLICO: { site: "Parco Urbano / Appalto Lotto A", client: "Comune / Ente", area: "Prato Centrale / Rotonda", m2: "12000", work: "Sfalcio e raccolta" },
    MULTI_SPORT: { site: "Complesso Sportivo", client: "Ente / Club", area: "Campo Rugby / Tennis Erba", m2: "8500", work: "Taglio e rigenerazione" },
  };
  const sp = sectorPlaceholders[course?.sectorType || "GOLF"] || sectorPlaceholders.GOLF;


  const tabs = [['areas','Siti, Aree & Lavori'],['fleet','Macchine & Robot'],['team','Operatori & Accessi'],['stock','Prodotti & Carburanti'],['irrig','Irrigatori'],['lookups','Compatibilità'],['users','Utenti']] as const;

  return (
    <div className="card-editorial p-5 border-2 border-[#0A4A2C] space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-current/10 pb-3">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#0A4A2C]" />
          <h2 className="font-display tabular-nums text-xl font-bold">{course.name}</h2>
          <select
            value={course.sectorType || 'GOLF'}
            onChange={async (e) => {
              await apiFetch(`/api/admin/courses/${courseId}/license`, { method: 'PATCH', body: JSON.stringify({ sectorType: e.target.value }) });
              load();
            }}
            className="ml-2 px-2.5 py-1 rounded-lg border border-current/20 bg-transparent text-xs font-bold"
          >
            <option value="GOLF">Settore: Golf Club</option>
            <option value="CALCIO">Settore: Campi da Calcio / Sport</option>
            <option value="VERDE_PUBBLICO">Settore: Manutenzione Verde</option>
            <option value="MULTI_SPORT">Settore: Multi-Impianto / Terzisti</option>
          </select>
        </div>
        <button onClick={onClose} className="p-1.5 rounded hover:bg-current/10"><X className="w-5 h-5" /></button>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs">
        <button type="button" onClick={() => setTab('areas')} className={`text-left p-2 rounded-lg transition ${tab === 'areas' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-white/10'}`}>1. Aree & Lavori</button>
        <button type="button" onClick={() => setTab('fleet')} className={`text-left p-2 rounded-lg transition ${tab === 'fleet' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-white/10'}`}>2. Parco Macchine</button>
        <button type="button" onClick={() => setTab('team')} className={`text-left p-2 rounded-lg transition ${tab === 'team' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-white/10'}`}>3. Squadra & PIN</button>
        <button type="button" onClick={() => setTab('stock')} className={`text-left p-2 rounded-lg transition ${tab === 'stock' ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-white/10'}`}>4. Magazzino & Prodotti</button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`px-3 py-1.5 rounded text-xs font-bold ${tab === k ? 'bg-[#0A4A2C] text-white' : 'border border-current/20'}`}>{l}</button>)}
      </div>

      {tab === 'areas' && (
        <div className="space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-current/5 space-y-2">
            <div className="font-bold">Impianti / Società Sportive / Clienti Committenti (opzionale per multi-campo)</div>
            <div className="flex flex-wrap gap-1.5">
              <input placeholder={sp.site} value={f.sName || ''} onChange={e => setF({ ...f, sName: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent flex-1" />
              <input placeholder={sp.client} value={f.sClient || ''} onChange={e => setF({ ...f, sClient: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-44" />
              <button onClick={() => addItem('site', { name: f.sName, clientName: f.sClient, sortOrder: (course.sites?.length || 0) + 1 })} className="btn-tria px-2.5"><Plus className="w-4 h-4" /></button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(course.sites || []).map((s: any) => (
                <span key={s.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-white/10 border border-current/15 font-bold">
                  {s.name} {s.clientName ? `(${s.clientName})` : ''}
                  <button onClick={() => delItem('site', s.id)} className="text-red-500"><Trash2 className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="font-bold">Aree / Campi</div>
              <div className="flex flex-wrap gap-1.5">
                {(course.sites || []).length > 0 && (
                  <select value={f.aSiteId || ''} onChange={e => setF({ ...f, aSiteId: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent">
                    <option value="">Sito (opz.)</option>
                    {course.sites.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                )}
                <input placeholder="Cod." value={f.aCode || ''} onChange={e => setF({ ...f, aCode: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-16" />
                <input placeholder={sp.area} value={f.aIt || ''} onChange={e => setF({ ...f, aIt: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent flex-1" />
                <input type="number" placeholder={sp.m2} value={f.aM2 || ''} onChange={e => setF({ ...f, aM2: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-16" />
                <label className="flex items-center gap-1 px-2 border border-current/20 rounded"><input type="checkbox" checked={Boolean(f.aRobot)} onChange={e => setF({ ...f, aRobot: e.target.checked })} /> 🤖 Robot</label>
                <button onClick={() => addItem('area', { siteId: f.aSiteId || null, code: f.aCode, nameIt: f.aIt, surfaceM2: f.aM2, isRobotCovered: f.aRobot, sortOrder: course.areas.length + 1 })} className="btn-tria px-2.5"><Plus className="w-4 h-4" /></button>
              </div>
              {course.areas.map((a: any) => <div key={a.id} className="flex justify-between p-2 rounded bg-current/5"><span>{a.site ? `[${a.site.name}] ` : ''}<b>{a.code}</b> {a.nameIt} ({a.surfaceM2} m²) {a.isRobotCovered ? '🤖' : ''}</span><button onClick={() => delItem('area', a.id)} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button></div>)}
            </div>
            <div className="space-y-2">
              <div className="font-bold">Tipi di Lavoro</div>
              <div className="flex gap-1.5">
                <input placeholder="Cod." value={f.wCode || ''} onChange={e => setF({ ...f, wCode: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-20" />
                <input placeholder={sp.work} value={f.wIt || ''} onChange={e => setF({ ...f, wIt: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent flex-1" />
                <button onClick={() => addItem('workType', { code: f.wCode, nameIt: f.wIt, sortOrder: course.workTypes.length + 1 })} className="btn-tria px-2.5"><Plus className="w-4 h-4" /></button>
              </div>
              {course.workTypes.map((w: any) => <div key={w.id} className="flex justify-between p-2 rounded bg-current/5"><span><b>{w.code}</b> {w.nameIt}</span><button onClick={() => delItem('workType', w.id)} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button></div>)}
            </div>
          </div>
        </div>
      )}

      {tab === 'fleet' && (
        <div className="grid md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2">
            <div className="font-bold">Macchinari &amp; Robot Autonomi</div>
            <div className="flex flex-wrap gap-1.5">
              <input placeholder="Nome mezzo" value={f.mName || ''} onChange={e => setF({ ...f, mName: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent flex-1" />
              <input placeholder="Marca (Toro, Deere...)" value={f.mBrand || ''} onChange={e => setF({ ...f, mBrand: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-32" />
              <input placeholder="Modello" value={f.mModel || ''} onChange={e => setF({ ...f, mModel: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-24" />
              <input placeholder="Matricola S/N" value={f.mSerial || ''} onChange={e => setF({ ...f, mSerial: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-28 font-mono" />
              <input type="number" placeholder="€/h" value={f.mCost || ''} onChange={e => setF({ ...f, mCost: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-14" />
              <input type="number" placeholder="Ore" value={f.mHrs || ''} onChange={e => setF({ ...f, mHrs: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-14" />
              <select value={f.mFuel || 'GASOLIO'} onChange={e => setF({ ...f, mFuel: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent">{['GASOLIO','BENZINA','MISCELA','ELETTRICO','NESSUNO'].map(x => <option key={x} value={x}>{x}</option>)}</select>
              <label className="flex items-center gap-1 px-2 border border-current/20 rounded"><input type="checkbox" checked={Boolean(f.mRobot)} onChange={e => setF({ ...f, mRobot: e.target.checked })} /> 🤖 Robot</label>
              <button onClick={() => addItem('machine', { name: f.mName, brand: f.mBrand, model: f.mModel, serialNumber: f.mSerial, hourlyCost: f.mCost, initialHours: f.mHrs, fuelType: f.mFuel, isAutonomousRobot: f.mRobot })} className="btn-tria px-2.5"><Plus className="w-4 h-4" /></button>
            </div>
            {course.machines.map((m: any) => <div key={m.id} className="flex justify-between p-2 rounded bg-current/5"><span>{m.isAutonomousRobot ? '🤖 ' : ''}<b>{m.name}</b> {m.brand ? `(${m.brand} ${m.model || ''})` : ''} {m.serialNumber ? `• S/N: ${m.serialNumber}` : ''} • {m.hourlyCost}€/h ({m.initialHours}h)</span><button onClick={() => delItem('machine', m.id)} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button></div>)}
          </div>
          <div className="space-y-2">
            <div className="font-bold">Attrezzature</div>
            <div className="flex gap-1.5">
              <input placeholder="Attrezzo" value={f.attName || ''} onChange={e => setF({ ...f, attName: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent flex-1" />
              <input type="number" placeholder="€/h" value={f.attCost || ''} onChange={e => setF({ ...f, attCost: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-20" />
              <button onClick={() => addItem('attachment', { name: f.attName, hourlyCost: f.attCost })} className="btn-tria px-2.5"><Plus className="w-4 h-4" /></button>
            </div>
            {course.attachments.map((a: any) => <div key={a.id} className="flex justify-between p-2 rounded bg-current/5"><span><b>{a.name}</b> • {a.hourlyCost}€/h</span><button onClick={() => delItem('attachment', a.id)} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button></div>)}
          </div>
        </div>
      )}

      {tab === 'team' && (
        <div className="space-y-2 max-w-3xl text-xs">
          <div className="font-bold">Operatori (con Accesso Personale Greenkeeper + PIN)</div>
          <div className="flex flex-wrap gap-1.5">
            <input placeholder="Cod." value={f.eCode || ''} onChange={e => setF({ ...f, eCode: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-14" />
            <input placeholder="Nome e Cognome" value={f.eName || ''} onChange={e => setF({ ...f, eName: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent flex-1" />
            <input placeholder="Email login (opz.)" value={f.eEmail || ''} onChange={e => setF({ ...f, eEmail: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-40" />
            <input placeholder="Password" value={f.ePass || ''} onChange={e => setF({ ...f, ePass: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-24" />
            <input placeholder="PIN" value={f.ePin || ''} onChange={e => setF({ ...f, ePin: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-20 font-mono" />
            <input type="number" placeholder="€/h" value={f.eCost || ''} onChange={e => setF({ ...f, eCost: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-14" />
            <button onClick={() => addItem('employee', { code: f.eCode, fullName: f.eName, email: f.eEmail, password: f.ePass, pinCode: f.ePin, hourlyCost: f.eCost })} className="btn-tria px-2.5"><Plus className="w-4 h-4" /></button>
          </div>
          {course.employees.map((e: any) => <div key={e.id} className="flex justify-between p-2 rounded bg-current/5"><span><b>{e.code || '-'}</b> {e.fullName} {e.user?.email ? `• Login: ${e.user.email}` : ''} {e.pinCode ? `• PIN: ${e.pinCode}` : ''} • Banca Ore: {e.hourBankBalance}h • {e.hourlyCost}€/h</span><button onClick={() => delItem('employee', e.id)} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button></div>)}
        </div>
      )}

      {tab === 'stock' && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            <input placeholder="Prodotto" value={f.pName || ''} onChange={e => setF({ ...f, pName: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent flex-1" />
            <input placeholder="kg/L" value={f.pUnit || 'kg'} onChange={e => setF({ ...f, pUnit: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-16" />
            <input type="number" placeholder="Q.tà" value={f.pStock || ''} onChange={e => setF({ ...f, pStock: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-16" />
            <input type="number" placeholder="Min." value={f.pMin || ''} onChange={e => setF({ ...f, pMin: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-16" />
            <input type="number" step="0.01" placeholder="€/u" value={f.pPrice || ''} onChange={e => setF({ ...f, pPrice: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-16" />
            <button onClick={() => addItem('product', { name: f.pName, unit: f.pUnit, initialStock: f.pStock, minThreshold: f.pMin, unitPrice: f.pPrice })} className="btn-tria px-2.5"><Plus className="w-4 h-4" /></button>
          </div>
          {course.products.map((p: any) => <div key={p.id} className="flex justify-between items-center p-2 rounded bg-current/5"><span><b>{p.name}</b> • <b>{p.currentStock} {p.unit}</b> • {p.unitPrice}€/{p.unit}</span><div className="flex gap-2"><button onClick={async () => { const q = prompt(`Carico ${p.name} (${p.unit}):`); if (q) { await apiFetch(`/api/admin/courses/${courseId}/items/product/${p.id}`, { method: "PATCH", body: JSON.stringify({ addStock: Number(q) }) }); load(); } }} className="px-2 py-0.5 rounded bg-[#0A4A2C] text-white font-bold">+ Carico</button><button onClick={() => delItem('product', p.id)} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button></div></div>)}
          <div className="flex flex-wrap gap-3 items-center pt-2 border-t border-current/10">
            <span className="font-bold">Carburanti €/L:</span>
            {(['GASOLIO','BENZINA','MISCELA'] as const).map(ft => <label key={ft} className="flex items-center gap-1">{ft}<input type="number" step="0.01" defaultValue={course.fuelPrices.find((x: any) => x.fuelType === ft)?.pricePerL || ''} onBlur={e => e.target.value && addItem('fuel', { fuelType: ft, pricePerL: e.target.value })} className="px-2 py-1 rounded border border-current/20 bg-transparent w-20" /></label>)}
          </div>
        </div>
      )}

      {tab === 'irrig' && (
        <div className="space-y-3 max-w-xl text-xs">
          <SprinklerCalculator currentFlowLh={Number(f.sprinklerFlowLh ?? 450)} onFlowChange={(tot) => setF({ ...f, sprinklerFlowLh: tot })} />
          <div className="grid grid-cols-2 gap-2">
            <label>Portata irrigatori (L/h)<input type="number" value={f.sprinklerFlowLh ?? 450} onChange={e => setF({ ...f, sprinklerFlowLh: e.target.value })} className="w-full px-2 py-1.5 rounded border border-current/20 bg-transparent mt-1" /></label>
            <label>Efficienza (0.1 - 1.0)<input type="number" step="0.05" value={f.systemEfficiency ?? 0.8} onChange={e => setF({ ...f, systemEfficiency: e.target.value })} className="w-full px-2 py-1.5 rounded border border-current/20 bg-transparent mt-1" /></label>
            <label>Soglia deficit (mm)<input type="number" step="0.1" value={f.deficitThresholdMm ?? 1.5} onChange={e => setF({ ...f, deficitThresholdMm: e.target.value })} className="w-full px-2 py-1.5 rounded border border-current/20 bg-transparent mt-1" /></label>
            <label>Allerta vento (km/h)<input type="number" value={f.highWindAlertKmh ?? 20} onChange={e => setF({ ...f, highWindAlertKmh: e.target.value })} className="w-full px-2 py-1.5 rounded border border-current/20 bg-transparent mt-1" /></label>
          </div>
          <button onClick={() => addItem('irrigation', f)} className="btn-tria px-4 py-2">Salva Parametri Irrigatori</button>
        </div>
      )}

      {tab === 'lookups' && (
        <div className="grid md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2"><div className="font-bold">Lavori → Aree</div>{course.workTypes.map((w: any) => <div key={w.id} className="p-2 rounded bg-current/5"><div className="font-semibold mb-1">{w.nameIt}</div><div className="flex flex-wrap gap-1">{course.areas.map((a: any) => { const ok = course.lookupWorkArea.some((x: any) => x.workTypeId === w.id && x.areaId === a.id); return <button key={a.id} onClick={() => toggleLookup({ type: 'WORK_AREA', workTypeId: w.id, areaId: a.id })} className={`px-2 py-0.5 rounded border ${ok ? 'bg-[#0A4A2C] text-white' : 'opacity-60'}`}>{a.nameIt}</button>; })}</div></div>)}</div>
          <div className="space-y-2"><div className="font-bold">Lavori → Macchine</div>{course.workTypes.map((w: any) => <div key={w.id} className="p-2 rounded bg-current/5"><div className="font-semibold mb-1">{w.nameIt}</div><div className="flex flex-wrap gap-1">{course.machines.map((m: any) => { const ok = course.lookupWorkMachine.some((x: any) => x.workTypeId === w.id && x.machineId === m.id); return <button key={m.id} onClick={() => toggleLookup({ type: 'WORK_MACHINE', workTypeId: w.id, machineId: m.id })} className={`px-2 py-0.5 rounded border ${ok ? 'bg-[#0A4A2C] text-white' : 'opacity-60'}`}>{m.name}</button>; })}</div></div>)}</div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-2 text-xs">
          <div className="flex flex-wrap gap-1.5">
            <input placeholder="Email" value={f.uEmail || ''} onChange={e => setF({ ...f, uEmail: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent flex-1" />
            <input placeholder="Nome" value={f.uName || ''} onChange={e => setF({ ...f, uName: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent flex-1" />
            <input placeholder="Password" value={f.uPass || ''} onChange={e => setF({ ...f, uPass: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent w-28" />
            <select value={f.uRole || 'GREENKEEPER'} onChange={e => setF({ ...f, uRole: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent">{['DIREZIONE','AGRONOMO','SUPERINTENDENT','GREENKEEPER'].map(r => <option key={r} value={r}>{r}</option>)}</select>
            <select value={f.uEmpId || ''} onChange={e => setF({ ...f, uEmpId: e.target.value })} className="px-2 py-1.5 rounded border border-current/20 bg-transparent"><option value="">Collega Operatore (opz.)</option>{course.employees.map((e: any) => <option key={e.id} value={e.id}>{e.fullName}</option>)}</select>
            <button onClick={async () => { await apiFetch('/api/admin/users/assign', { method: 'POST', body: JSON.stringify({ email: f.uEmail, fullName: f.uName, password: f.uPass, globalRole: f.uRole, courseId, courseRole: f.uRole, employeeId: f.uEmpId || undefined }) }); setF({}); load(); }} className="btn-tria px-3"><Plus className="w-4 h-4" /></button>
          </div>
          {course.memberships.map((m: any) => <div key={m.id} className="flex justify-between p-2 rounded bg-current/5"><span><b>{m.user.fullName}</b> ({m.user.email}) — <b>{m.role}</b></span><button onClick={() => delItem('membership', m.id)} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button></div>)}
        </div>
      )}
    </div>
  );
};
