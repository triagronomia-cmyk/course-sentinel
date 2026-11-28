import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileDown, RefreshCw, Droplets, Tractor, AlertTriangle, Euro } from 'lucide-react';
import { AppRole, apiFetch } from '../lib/api';

interface Props {
  courseId: string;
  effectiveRole: AppRole;
  previewRole: AppRole | '';
  summary: any;
  bootstrap: any;
  weatherData: any;
  onRefresh: () => void;
}

export const ControlRoomPage: React.FC<Props> = ({
  courseId,
  effectiveRole,
  previewRole,
  summary,
  bootstrap,
  weatherData,
  onRefresh,
}) => {
  const { t } = useTranslation();
  const [syncing, setSyncing] = useState(false);
  const canSeeCosts = effectiveRole === 'ADMIN' || effectiveRole === 'DIREZIONE';
  const canEditRates = effectiveRole === 'ADMIN' || effectiveRole === 'DIREZIONE';

  const handleSyncWeather = async () => {
    setSyncing(true);
    try {
      await apiFetch('/api/weather/sync', { method: 'POST', courseId, previewRole });
      onRefresh();
    } finally {
      setSyncing(false);
    }
  };

  const handleDownloadPdf = async () => {
    const token = localStorage.getItem('cs_token');
    const resp = await fetch('/api/pdf/summary', {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-course-id': courseId,
        ...(previewRole ? { 'x-preview-role': previewRole } : {}),
      },
    });
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Course-Sentinel-Report.pdf`;
    a.click();
  };

  const updateRate = async (type: string, id: string, price: string) => {
    await apiFetch('/api/ops/rates', {
      method: 'PATCH',
      courseId,
      previewRole,
      body: JSON.stringify({ type, id, price: Number(price) }),
    });
    onRefresh();
  };

  if (!summary) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#b09e3e]">
            {t(`roles.${effectiveRole}`)}
          </span>
          <h1 className="font-serif text-3xl font-bold">{t('app.dashboard')}</h1>
        </div>
        <button onClick={handleDownloadPdf} className="btn-tria text-sm">
          <FileDown className="w-4 h-4" /> {t('app.exportPdf')}
        </button>
      </div>

      {canSeeCosts && summary.financial && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="card-editorial p-4 border-l-4 border-l-[#11550b]">
            <div className="text-xs opacity-70 uppercase">Totale Generale</div>
            <div className="text-2xl font-serif font-bold text-[#11550b] mt-1">
              € {summary.financial.grandTotalEur.toFixed(2)}
            </div>
          </div>
          <div className="card-editorial p-4">
            <div className="text-xs opacity-70 uppercase">Manodopera</div>
            <div className="text-xl font-bold mt-1">€ {summary.financial.totalLaborEur.toFixed(2)}</div>
          </div>
          <div className="card-editorial p-4">
            <div className="text-xs opacity-70 uppercase">Macchinari</div>
            <div className="text-xl font-bold mt-1">€ {summary.financial.totalMachinesEur.toFixed(2)}</div>
          </div>
          <div className="card-editorial p-4">
            <div className="text-xs opacity-70 uppercase">Carburanti</div>
            <div className="text-xl font-bold mt-1">€ {summary.financial.totalFuelEur.toFixed(2)}</div>
          </div>
          <div className="card-editorial p-4">
            <div className="text-xs opacity-70 uppercase">Prodotti</div>
            <div className="text-xl font-bold mt-1">€ {summary.financial.totalProductsEur.toFixed(2)}</div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-editorial p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <Tractor className="w-5 h-5 text-[#11550b]" /> {t('app.fleet')}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-current/15 opacity-70">
                  <th className="py-2">Macchina</th>
                  <th>Ore Lav.</th>
                  <th>Totale Ore</th>
                  <th>Fermo Off.</th>
                </tr>
              </thead>
              <tbody>
                {summary.fleet.map((m: any) => (
                  <tr key={m.id} className="border-b border-current/5">
                    <td className="py-2 font-semibold">{m.name}</td>
                    <td>{m.workedHours} h</td>
                    <td className="font-bold">{m.totalHours} h</td>
                    <td className={m.downtimeHours > 0 ? 'text-amber-600 font-bold' : ''}>{m.downtimeHours} h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-editorial p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#b09e3e]" /> Magazzino & Scorte
          </h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {bootstrap?.products?.map((p: any) => {
              const low = p.currentStock <= p.minThreshold;
              return (
                <div key={p.id} className={`p-3 rounded-lg flex justify-between items-center text-xs ${low ? 'bg-amber-500/15 border border-amber-500/40' : 'bg-[#f6f5f0] dark:bg-white/5'}`}>
                  <span className="font-semibold">{p.name}</span>
                  <span className={low ? 'text-amber-700 dark:text-amber-300 font-bold' : ''}>
                    {p.currentStock} {p.unit}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {weatherData && (
        <div className="card-editorial p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold flex items-center gap-2">
              <Droplets className="w-5 h-5 text-[#11550b]" /> {t('app.weather')}
            </h2>
            {(effectiveRole === 'AGRONOMO' || effectiveRole === 'ADMIN') && (
              <button onClick={handleSyncWeather} disabled={syncing} className="btn-gold text-xs py-2">
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} /> Sync Meteo
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-current/15 opacity-70">
                  <th className="py-2">Data</th>
                  <th>ET0 (mm)</th>
                  <th>Deficit 7gg</th>
                  <th>Irriga</th>
                  <th>Green (h / L)</th>
                  <th>Tee (h / L)</th>
                  <th>Fairway (h / L)</th>
                  <th>Alert</th>
                </tr>
              </thead>
              <tbody>
                {weatherData.plans?.slice(-10).map((pl: any) => (
                  <tr key={pl.id} className="border-b border-current/5">
                    <td className="py-2 font-semibold">{String(pl.date).slice(0, 10)}</td>
                    <td>{weatherData.weather?.find((w: any) => w.date === pl.date)?.et0Mm ?? '-'}</td>
                    <td className="font-bold">{pl.deficitMm} mm</td>
                    <td>
                      <span className={`px-2 py-0.5 rounded font-bold ${pl.shouldIrrigate ? 'bg-[#11550b] text-white' : 'bg-current/10'}`}>
                        {pl.shouldIrrigate ? 'SÌ' : 'NO'}
                      </span>
                    </td>
                    <td>{pl.greenHours}h / {pl.greenLiters}L</td>
                    <td>{pl.teeHours}h / {pl.teeLiters}L</td>
                    <td>{pl.fairwayHours}h / {pl.fairwayLiters}L</td>
                    <td className="text-amber-600 font-bold">{pl.alertNote || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {canEditRates && bootstrap && (
        <div className="card-editorial p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <Euro className="w-5 h-5 text-[#b09e3e]" /> Listini & Tariffe Campo (€)
          </h2>
          <div className="grid md:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2">
              <div className="font-bold uppercase opacity-70">Dipendenti (€/h)</div>
              {bootstrap.employees.map((e: any) => (
                <div key={e.id} className="flex justify-between items-center gap-2">
                  <span>{e.fullName}</span>
                  <input type="number" step="0.5" defaultValue={e.hourlyCost} onBlur={(ev) => updateRate('EMPLOYEE', e.id, ev.target.value)} className="w-20 px-2 py-1 rounded border border-current/20 bg-transparent text-right" />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="font-bold uppercase opacity-70">Macchinari (€/h)</div>
              {bootstrap.machines.map((m: any) => (
                <div key={m.id} className="flex justify-between items-center gap-2">
                  <span className="truncate">{m.name}</span>
                  <input type="number" step="0.5" defaultValue={m.hourlyCost} onBlur={(ev) => updateRate('MACHINE', m.id, ev.target.value)} className="w-20 px-2 py-1 rounded border border-current/20 bg-transparent text-right" />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="font-bold uppercase opacity-70">Carburanti (€/L)</div>
              {bootstrap.fuelPrices.map((f: any) => (
                <div key={f.fuelType} className="flex justify-between items-center gap-2">
                  <span>{f.fuelType}</span>
                  <input type="number" step="0.05" defaultValue={f.pricePerL} onBlur={(ev) => updateRate('FUEL', f.fuelType, ev.target.value)} className="w-20 px-2 py-1 rounded border border-current/20 bg-transparent text-right" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
