import React, { useEffect, useState } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import { AppRole, apiFetch } from '../lib/api';
import { WorkshopPanel } from './WorkshopPanel';

export const OperationsAndWorkshopPanel: React.FC<{
  courseId: string;
  previewRole: AppRole | '';
  canManage: boolean;
  bootstrap: any;
  onRefresh: () => void;
}> = ({ courseId, previewRole, canManage, onRefresh }) => {
  const [workLogs, setWorkLogs] = useState<any[]>([]);
  const [maintLogs, setMaintLogs] = useState<any[]>([]);
  const [fleetStatus, setFleetStatus] = useState<any[]>([]);

  const loadAll = async () => {
    const [wRes, mRes] = await Promise.all([
      apiFetch('/api/ops/worklogs', { courseId, previewRole }),
      apiFetch('/api/ops/maintenance', { courseId, previewRole }),
    ]);
    setWorkLogs(wRes.logs || []);
    setMaintLogs(mRes.logs || []);
    setFleetStatus(mRes.fleetStatus || []);
  };

  useEffect(() => { if (courseId) loadAll(); }, [courseId, previewRole]);

  const validateLog = async (id: string) => {
    await apiFetch(`/api/ops/worklogs/${id}/validate`, { method: 'PATCH', courseId, previewRole });
    loadAll();
  };

  const deleteLog = async (id: string) => {
    if (!confirm('Eliminare questo lavoro e ripristinare eventuali prodotti in magazzino?')) return;
    await apiFetch(`/api/ops/worklogs/${id}`, { method: 'DELETE', courseId, previewRole });
    loadAll(); onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="card-editorial p-5 space-y-3">
        <h2 className="font-display tabular-nums text-xl font-bold">Registro Lavori Svolti</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-current/15 opacity-70">
                <th className="py-2">#</th><th>Data</th><th>Operatore</th><th>Area / Lavoro</th><th>Ore</th><th>Stato</th>{canManage && <th>Azioni</th>}
              </tr>
            </thead>
            <tbody>
              {workLogs.slice(0, 20).map((l: any) => (
                <tr key={l.id} className="border-b border-current/5">
                  <td className="py-2 font-bold">#{l.progressiveNo}</td>
                  <td>{String(l.performedAt).slice(0, 10)}</td>
                  <td>{l.employee?.fullName}</td>
                  <td><b>{l.area?.nameIt}</b> — {l.workType?.nameIt}</td>
                  <td>{l.hoursWorked}h</td>
                  <td>{l.validatedById ? <span className="text-[#0A4A2C] font-bold">✓ Approvato</span> : <span className="opacity-60">In attesa</span>}</td>
                  {canManage && (
                    <td className="flex gap-2 py-2">
                      {!l.validatedById && <button onClick={() => validateLog(l.id)} title="Approva" className="text-[#0A4A2C]"><CheckCircle2 className="w-4 h-4" /></button>}
                      <button onClick={() => deleteLog(l.id)} title="Elimina" className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <WorkshopPanel courseId={courseId} previewRole={previewRole} fleetStatus={fleetStatus} maintLogs={maintLogs} onReload={loadAll} />
    </div>
  );
};
