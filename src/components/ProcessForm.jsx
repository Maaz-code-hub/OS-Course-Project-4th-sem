import React, { useState, useEffect } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { Plus, HelpCircle } from 'lucide-react';

export default function ProcessForm() {
  const { processes, addProcess, algorithm } = useSimulation();

  const [id, setId] = useState('');
  const [arrivalTime, setArrivalTime] = useState('0');
  const [burstTime, setBurstTime] = useState('5');
  const [priority, setPriority] = useState('1');

  // Auto-generate next Process ID based on current list
  useEffect(() => {
    const existingNums = processes
      .map(p => {
        const match = p.id.match(/^P(\d+)$/i);
        return match ? parseInt(match[1]) : null;
      })
      .filter(n => n !== null);
    
    const nextNum = existingNums.length > 0 ? Math.max(...existingNums) + 1 : processes.length + 1;
    setId(`P${nextNum}`);
  }, [processes]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!id.trim()) return;

    addProcess({
      id: id.trim().toUpperCase(),
      arrivalTime: parseInt(arrivalTime) || 0,
      burstTime: parseInt(burstTime) || 1,
      priority: parseInt(priority) || 1,
    });

    // Reset values but keep id auto-incremented
    setArrivalTime('0');
    setBurstTime('5');
    setPriority('1');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {/* Process ID */}
        <div>
          <label className="block text-[10px] text-cyber-textMuted uppercase font-mono tracking-wider mb-1">
            Process ID
          </label>
          <input
            type="text"
            required
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="e.g. P1"
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-cyber-border text-white text-sm focus:border-cyber-primary focus:outline-none focus:shadow-neon-primary transition-all duration-200"
          />
        </div>

        {/* Priority */}
        <div>
          <label className="block text-[10px] text-cyber-textMuted uppercase font-mono tracking-wider mb-1 flex items-center gap-1">
            Priority <span className="text-[8px] text-cyber-textMuted lowercase">(optional)</span>
          </label>
          <input
            type="number"
            min="1"
            max="20"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-cyber-border text-white text-sm focus:border-cyber-primary focus:outline-none focus:shadow-neon-primary transition-all duration-200"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Arrival Time */}
        <div>
          <label className="block text-[10px] text-cyber-textMuted uppercase font-mono tracking-wider mb-1">
            Arrival Time (AT)
          </label>
          <input
            type="number"
            min="0"
            required
            value={arrivalTime}
            onChange={(e) => setArrivalTime(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-cyber-border text-white text-sm focus:border-cyber-primary focus:outline-none focus:shadow-neon-primary transition-all duration-200"
          />
        </div>

        {/* Burst Time */}
        <div>
          <label className="block text-[10px] text-cyber-textMuted uppercase font-mono tracking-wider mb-1">
            Burst Time (BT)
          </label>
          <input
            type="number"
            min="1"
            required
            value={burstTime}
            onChange={(e) => setBurstTime(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-cyber-border text-white text-sm focus:border-cyber-primary focus:outline-none focus:shadow-neon-primary transition-all duration-200"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyber-primary to-cyber-secondary text-cyber-bg font-bold text-xs uppercase tracking-wider shadow-neon-primary hover:opacity-90 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200"
      >
        <Plus className="w-4 h-4" />
        Add Process
      </button>
    </form>
  );
}
