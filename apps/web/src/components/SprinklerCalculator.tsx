import React, { useState } from 'react';
import { SPRINKLER_MODELS } from '../lib/sprinklers';

export const SprinklerCalculator: React.FC<{
  currentFlowLh: number;
  onFlowChange: (totalFlowLh: number) => void;
}> = ({ currentFlowLh, onFlowChange }) => {
  const [modelId, setModelId] = useState('custom');
  const [unitFlow, setUnitFlow] = useState(currentFlowLh || 450);
  const [count, setCount] = useState(1);

  const handleModel = (id: string) => {
    setModelId(id);
    const found = SPRINKLER_MODELS.find((m) => m.id === id);
    if (found && id !== 'custom') {
      setUnitFlow(found.flowLh);
      onFlowChange(found.flowLh * count);
    }
  };

  const handleCount = (n: number) => {
    const qty = Math.max(1, n || 1);
    setCount(qty);
    onFlowChange(unitFlow * qty);
  };

  const handleUnit = (fl: number) => {
    const val = Math.max(1, fl || 1);
    setUnitFlow(val);
    onFlowChange(val * count);
  };

  return (
    <div className="p-3 rounded-lg bg-[#0A4A2C]/10 border border-[#0A4A2C]/30 grid sm:grid-cols-3 gap-2 text-xs">
      <div>
        <label className="font-bold opacity-80">Modello Irrigatore</label>
        <select value={modelId} onChange={(e) => handleModel(e.target.value)} className="w-full px-2 py-1.5 rounded border border-current/20 bg-transparent mt-1">
          {SPRINKLER_MODELS.map((m) => (
            <option key={m.id} value={m.id}>{m.name} — {m.flowLh} L/h</option>
          ))}
        </select>
      </div>
      <div>
        <label className="font-bold opacity-80">Portata singolo (L/h)</label>
        <input type="number" value={unitFlow} onChange={(e) => handleUnit(Number(e.target.value))} className="w-full px-2 py-1.5 rounded border border-current/20 bg-transparent mt-1" />
      </div>
      <div>
        <label className="font-bold opacity-80">N° Irrigatori attivi</label>
        <input type="number" min="1" value={count} onChange={(e) => handleCount(Number(e.target.value))} className="w-full px-2 py-1.5 rounded border border-current/20 bg-transparent mt-1 font-bold" />
      </div>
    </div>
  );
};
