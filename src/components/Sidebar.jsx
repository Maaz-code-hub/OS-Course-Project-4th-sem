import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import ProcessForm from './ProcessForm';
import { Sparkles, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Sidebar() {
  const { processes, removeProcess, clearAll, generateRandom, isPlaying } = useSimulation();

  return (
    <div className="w-full lg:w-80 flex flex-col gap-6">
      {/* Input section card */}
      <div className="glass-panel rounded-2xl p-5 border border-cyber-border">
        <h2 className="text-sm font-bold tracking-wider text-white uppercase mb-4 flex items-center gap-2">
          <span className="w-1.5 h-3 bg-cyber-primary rounded-full"></span>
          Configure Processes
        </h2>
        
        <ProcessForm />
        
        {/* Helper quick buttons */}
        <div className="grid grid-cols-2 gap-2 mt-3">
          <button
            onClick={generateRandom}
            disabled={isPlaying}
            className="flex items-center justify-center gap-1.5 px-3 py-2 border border-cyber-primary/20 bg-cyber-primary/5 text-cyber-primary rounded-xl text-xs font-semibold hover:bg-cyber-primary/10 hover:border-cyber-primary/40 disabled:opacity-50 disabled:pointer-events-none transition-all duration-200"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Random</span>
          </button>
          
          <button
            onClick={clearAll}
            disabled={isPlaying}
            className="flex items-center justify-center gap-1.5 px-3 py-2 border border-cyber-danger/20 bg-cyber-danger/5 text-cyber-danger rounded-xl text-xs font-semibold hover:bg-cyber-danger/10 hover:border-cyber-danger/40 disabled:opacity-50 disabled:pointer-events-none transition-all duration-200"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Active Processes list card */}
      <div className="glass-panel rounded-2xl p-5 border border-cyber-border flex-1 flex flex-col min-h-[300px]">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
            <span className="w-1.5 h-3 bg-cyber-secondary rounded-full"></span>
            Process Registry
          </h2>
          <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-cyber-border text-[10px] font-mono text-cyber-textMuted uppercase">
            Count: {processes.length}
          </span>
        </div>

        {/* Scrollable list */}
        <div className="flex-1 overflow-y-auto max-h-[400px] lg:max-h-none space-y-2 pr-1 custom-scrollbar">
          <AnimatePresence initial={false}>
            {processes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 text-cyber-textMuted border border-dashed border-cyber-border rounded-xl bg-slate-950/20">
                <p className="text-xs font-mono">No processes loaded.</p>
                <p className="text-[10px] mt-1 max-w-[200px]">
                  Add processes manually or click "Random" to generate samples.
                </p>
              </div>
            ) : (
              processes.map((process) => (
                <motion.div
                  key={process.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-cyber-border hover:border-cyber-primary/20 hover:bg-slate-950/70 transition-all duration-150 group"
                >
                  <div className="flex items-center gap-3">
                    {/* Process color identifier */}
                    <div
                      className="w-3 h-3 rounded-md shadow-lg"
                      style={{
                        backgroundColor: process.color,
                        boxShadow: `0 0 8px ${process.color}60`,
                      }}
                    ></div>
                    <div>
                      <div className="text-sm font-bold text-white tracking-wide">
                        {process.id}
                      </div>
                      <div className="flex gap-3 text-[10px] text-cyber-textMuted font-mono">
                        <span>AT: <strong className="text-white">{process.arrivalTime}</strong></span>
                        <span>BT: <strong className="text-white">{process.burstTime}</strong></span>
                        <span>Prio: <strong className="text-white">{process.priority}</strong></span>
                      </div>
                    </div>
                  </div>

                  <button
                    disabled={isPlaying}
                    onClick={() => removeProcess(process.id)}
                    className="p-1 text-cyber-textMuted hover:text-cyber-danger hover:bg-cyber-danger/10 rounded-lg opacity-0 group-hover:opacity-100 disabled:opacity-0 disabled:pointer-events-none transition-all duration-150"
                    title="Remove Process"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
