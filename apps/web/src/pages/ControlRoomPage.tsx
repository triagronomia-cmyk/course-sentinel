import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileDown, RefreshCw, Droplets, Tractor, AlertTriangle, Euro, Wrench, Package, BarChart3 } from 'lucide-react';
import { AppRole, apiFetch } from '../lib/api';
import { OperationsAndWorkshopPanel } from '../components/OperationsAndWorkshopPanel';
import { CommandBoardPanel } from '../components/CommandBoardPanel';
import { OemPartsAndServicePanel } from '../components/OemPartsAndServicePanel';

interface Props {
  courseId: string; effectiveRole: AppRole; previewRole: AppRole | '';
  summary: any; bootstrap: any; weatherData: any; onRefresh: () => void;
}

export const ControlRoomPage: React.FC<Props> = ({
  courseId, effectiveRole, previewRole, summary, bootstrap, weatherData, onRefresh,
}) => {
  const { t } = useTranslation();
  const [syncing, setSyncing] = useState(false);
  const [section, setSection] = useState<'command' | 'finance' | 'fleet' | 'overview'>('command');

  const canSeeCosts = effectiveRole === 'ADMIN' || effectiveRole === 'DIREZIONE';
  const canEditRates = effectiveRole === 'ADMIN' || effectiveRole === 'DIREZIONE';

  const handleSyncWeather = async () => {
    setSyncing(true);
    try { await apiFetch('/api/weather/sync', { method: 'POST', courseId, previewRole }); onRefresh(); } finally { setSyncing(false); }
  };

  const handleDownloadPdf = async () => {
    const token = localStorage.getItem('cs_token');
    const resp = await fetch('/api/pdf/summary', {
      headers: { Authorization: `Bearer ${token}`, 'x-course-id': courseId, ...(previewRole ? { 'x-preview-role': previewRole } : {}) },
    });
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'Course Sentinel-Report.pdf'; a.click();
  };

  const updateRate = async (type: string, id: string, price: string) => {
    await apiFetch('/api/ops/rates', { method: 'PATCH', courseId, previewRole, body: JSON.stringify({ type, id, price: Number(price) }) });
    onRefresh();
  };

  if (!summary) return null;

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-start pb-10">
      <aside className="w-full lg:w-60 bg-white/95 dark:bg-[#111827]/95 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm shrink-0 overflow-hidden">
        <div className="hidden lg:flex p-5 border-b border-slate-200/80 dark:border-white/10 flex-col items-center text-center">
          <img src="/logo-completo.png" alt="Triagronomia" className="h-20 w-auto object-contain mb-2 dark:brightness-0 dark:invert" />
          <span className="text-sm font-black leading-tight text-[#0A4A2C] dark:text-emerald-400 uppercase tracking-wider">
            CRUSCOTTO<br />COSTI &amp; CAMPO
          </span>
          <span className="mt-1.5 text-[11px] font-semibold text-slate-500">{bootstrap?.course?.name || ''}</span>
        </div>

        <nav className="p-2 flex lg:block gap-1.5 overflow-x-auto lg:space-y-1">
          <button onClick={() => setSection('command')} className={`w-full text-left whitespace-nowrap flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${section === 'command' ? 'bg-[#0A4A2C] text-white font-semibold' : 'hover:bg-slate-100 dark:hover:bg-white/5'}`}>
            <AlertTriangle className="w-4 h-4" /> Comando &amp; Squadra
          </button>
          <button onClick={() => setSection('finance')} className={`w-full text-left whitespace-nowrap flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${section === 'finance' ? 'bg-[#0A4A2C] text-white font-semibold' : 'hover:bg-slate-100 dark:hover:bg-white/5'}`}>
            <BarChart3 className="w-4 h-4" /> Costi &amp; Magazzino
          </button>
          <button onClick={() => setSection('fleet')} className={`w-full text-left whitespace-nowrap flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${section === 'fleet' ? 'bg-[#0A4A2C] text-white font-semibold' : 'hover:bg-slate-100 dark:hover:bg-white/5'}`}>
            <Wrench className="w-4 h-4" /> Parco Macchine &amp; Officina
          </button>
          <button onClick={() => setSection('overview')} className={`w-full text-left whitespace-nowrap flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${section === 'overview' ? 'bg-[#0A4A2C] text-white font-semibold' : 'hover:bg-slate-100 dark:hover:bg-white/5'}`}>
            <Droplets className="w-4 h-4" /> Meteo &amp; Irrigazione
          </button>
          <div className="lg:pt-2 lg:mt-2 lg:border-t border-slate-200/80 dark:border-white/10 shrink-0">
            <button onClick={handleDownloadPdf} className="w-full text-left whitespace-nowrap flex items-center gap-2 px-3 py-2 text-xs font-bold rounded-lg bg-[#B8964A]/15 text-[#8A6D2B] dark:text-[#D4B46A] hover:bg-[#B8964A]/25">
              <FileDown className="w-4 h-4" /> {t('app.exportPdf')}
            </button>
          </div>
        </nav>
      </aside>

      <div className="flex-1 min-w-0 space-y-6 w-full">
        {section === 'command' && (<CommandBoardPanel courseId={courseId} previewRole={previewRole} bootstrap={bootstrap} onWorkCompleted={onRefresh} />)}
        {section === 'finance' && (
          <div className="space-y-6">
            {canSeeCosts && summary.financial && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                <div className="card-editorial p-4 border-l-4 border-l-[#0A4A2C] bg-gradient-to-r from-emerald-50/50 via-white to-white dark:from-emerald-950/30 dark:via-[#111827] dark:to-[#111827]">
                  <div className="text-[11px] font-bold uppercase text-slate-500">Totale Generale</div>
                  <div className="text-2xl font-display font-black tabular-nums text-[#0A4A2C] dark:text-emerald-300 mt-1">€ {Number(summary.financial?.grandTotalEur || 0).toFixed(2)}</div>
                </div>
                <div className="card-editorial p-4 border-l-4 border-l-slate-300"><div className="text-[11px] font-bold uppercase text-slate-500">Manodopera</div><div className="text-xl font-display font-extrabold tabular-nums mt-1">€ {Number(summary.financial?.totalLaborEur || 0).toFixed(2)}</div></div>
                <div className="card-editorial p-4 border-l-4 border-l-slate-300"><div className="text-[11px] font-bold uppercase text-slate-500">Macchinari</div><div className="text-xl font-display font-extrabold tabular-nums mt-1">€ {Number(summary.financial?.totalMachinesEur || 0).toFixed(2)}</div></div>
                <div className="card-editorial p-4 border-l-4 border-l-[#B8964A]"><div className="text-[11px] font-bold uppercase text-slate-500">Carburanti</div><div className="text-xl font-display font-extrabold tabular-nums mt-1">€ {Number(summary.financial?.totalFuelEur || 0).toFixed(2)}</div></div>
                <div className="card-editorial p-4 border-l-4 border-l-sky-500"><div className="text-[11px] font-bold uppercase text-slate-500">Prodotti</div><div className="text-xl font-display font-extrabold tabular-nums mt-1">€ {Number(summary.financial?.totalProductsEur || 0).toFixed(2)}</div></div>
              </div>
            )}

            <div className="card-editorial p-4 sm:p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold flex items-center gap-2"><Package className="w-5 h-5 text-[#B8964A]" /> Magazzino &amp; Scorte</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {(bootstrap?.products || []).map((p: any) => {
                  const low = p.currentStock <= p.minThreshold;
                  return (
                    <div key={p.id} className={`p-3 rounded-xl flex justify-between items-center text-xs border ${low ? 'border-l-4 border-l-amber-500 bg-amber-50/70 dark:bg-amber-950/30 border-amber-200' : 'bg-slate-50/80 dark:bg-white/5 border-slate-200/70 dark:border-white/10'}`}>
                      <span className="font-bold">{p.name}</span>
                      <span className={`px-2 py-0.5 rounded-full font-extrabold ${low ? 'bg-amber-100 text-amber-900' : 'text-slate-700 dark:text-slate-200'}`}>{p.currentStock} {p.unit}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {canEditRates && bootstrap && (
              <div className="card-editorial p-6 space-y-4">
                <h2 className="font-display text-lg font-extrabold flex items-center gap-2"><Euro className="w-5 h-5 text-[#B8964A]" /> Listini &amp; Tariffe Campo (€)</h2>
                <div className="grid md:grid-cols-3 gap-6 text-xs">
                  <div className="space-y-2"><div className="font-bold uppercase text-slate-500">Dipendenti (€/h)</div>{(bootstrap.employees || []).map((e: any) => (<div key={e.id} className="flex justify-between items-center gap-2"><span>{e.fullName}</span><input type="number" step="0.5" defaultValue={e.hourlyCost} onBlur={(ev) => updateRate('EMPLOYEE', e.id, ev.target.value)} className="w-20 px-2 py-1 rounded-lg border border-slate-300 dark:border-white/15 bg-transparent text-right font-bold" /></div>))}</div>
                  <div className="space-y-2"><div className="font-bold uppercase text-slate-500">Macchinari (€/h)</div>{(bootstrap.machines || []).map((m: any) => (<div key={m.id} className="flex justify-between items-center gap-2"><span className="truncate">{m.name}</span><input type="number" step="0.5" defaultValue={m.hourlyCost} onBlur={(ev) => updateRate('MACHINE', m.id, ev.target.value)} className="w-20 px-2 py-1 rounded-lg border border-slate-300 dark:border-white/15 bg-transparent text-right font-bold" /></div>))}</div>
                  <div className="space-y-2"><div className="font-bold uppercase text-slate-500">Carburanti (€/L)</div>{(bootstrap.fuelPrices || []).map((f: any) => (<div key={f.fuelType} className="flex justify-between items-center gap-2"><span>{f.fuelType}</span><input type="number" step="0.05" defaultValue={f.pricePerL} onBlur={(ev) => updateRate('FUEL', f.fuelType, ev.target.value)} className="w-20 px-2 py-1 rounded-lg border border-slate-300 dark:border-white/15 bg-transparent text-right font-bold" /></div>))}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {section === 'fleet' && (
          <div className="space-y-6">
            <div className="card-editorial p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold flex items-center gap-2"><Tractor className="w-5 h-5 text-[#0A4A2C]" /> Parco Macchine &amp; Ore Lavoro</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead><tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 uppercase text-[11px]"><th className="py-2">Macchina</th><th>Ore Lav.</th><th>Totale Ore</th><th>Fermo Off.</th></tr></thead>
                  <tbody>{(summary.fleet || []).map((m: any) => (<tr key={m.id} className="border-b border-slate-100 dark:border-white/5"><td className="py-2 font-bold">{m.name}</td><td>{m.workedHours} h</td><td className="font-extrabold">{m.totalHours} h</td><td><span className={`px-2 py-0.5 rounded-full font-bold ${m.downtimeHours > 0 ? 'bg-amber-100 text-amber-800' : 'text-slate-500'}`}>{m.downtimeHours} h</span></td></tr>))}</tbody>
                </table>
              </div>
            </div>
            <OemPartsAndServicePanel courseId={courseId} effectiveRole={effectiveRole} previewRole={previewRole} machines={bootstrap?.machines || []} />
            <OperationsAndWorkshopPanel courseId={courseId} previewRole={previewRole} canManage={canEditRates} bootstrap={bootstrap} onRefresh={onRefresh} />
          </div>
        )}

        {section === 'overview' && (
          <div className="space-y-6">
            {weatherData ? (
              <div className="card-editorial p-6 space-y-4">
                <div className="flex items-center justify-between"><h2 className="font-display text-lg font-extrabold flex items-center gap-2"><Droplets className="w-5 h-5 text-[#0A4A2C]" /> {t('app.weather')}</h2>{(effectiveRole === 'AGRONOMO' || effectiveRole === 'ADMIN') && (<button onClick={handleSyncWeather} disabled={syncing} className="btn-gold text-xs py-1.5 px-3"><RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} /> Sync Meteo</button>)}</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead><tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 uppercase text-[11px]"><th className="py-2">Data</th><th>ET0</th><th>Deficit 7gg</th><th>Irriga</th><th>Green</th><th>Tee</th><th>Fairway</th><th>Alert</th></tr></thead>
                    <tbody>{(weatherData.plans || []).slice(-10).map((pl: any) => (<tr key={pl.id} className="border-b border-slate-100 dark:border-white/5"><td className="py-2 font-bold">{String(pl.date).slice(0, 10)}</td><td>{weatherData.weather?.find((w: any) => w.date === pl.date)?.et0Mm ?? '-'}</td><td className="font-bold">{pl.deficitMm} mm</td><td><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${pl.shouldIrrigate ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 dark:bg-white/10'}`}>{pl.shouldIrrigate ? 'SÌ' : 'NO'}</span></td><td>{pl.greenHours}h / {pl.greenLiters}L</td><td>{pl.teeHours}h / {pl.teeLiters}L</td><td>{pl.fairwayHours}h / {pl.fairwayLiters}L</td><td className="text-amber-600 font-bold">{pl.alertNote || ''}</td></tr>))}</tbody>
                  </table>
                </div>
              </div>
            ) : (<div className="card-editorial p-6 text-center text-sm text-slate-500">Nessun dato meteo sincronizzato.</div>)}
          </div>
        )}
      </div>
    </div>
  );
};
