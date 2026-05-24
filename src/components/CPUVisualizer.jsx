import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import ProcessCard from './ProcessCard';
import { Cpu, Power, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CPUVisualizer() {
  const { processes, currentTick, simulationResults } = useSimulation();

  const tickState = simulationResults.simulationTicks?.[currentTick] || {
    runningProcessId: null,
    remainingTimes: {},
  };

  const runningId = tickState.runningProcessId;
  const runningProcess = runningId ? processes.find(p => p.id === runningId) : null;
  const remainingTime = runningProcess ? (tickState.remainingTimes[runningId] ?? 0) : 0;
  const isIdle = !runningProcess;

  return (
    <div className="glass-panel rounded-2xl p-5 border border-cyber-border flex flex-col items-center justify-between min-h-[220px] w-full lg:w-72">
      <div className="flex items-center justify-between w-full mb-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyber-primary" />
          CPU Socket
        </h3>
        <span className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-widest font-mono px-2 py-0.5 rounded bg-slate-900 border border-cyber-border">
          <span className={`w-1.5 h-1.5 rounded-full ${isIdle ? 'bg-cyber-danger' : 'bg-cyber-success animate-pulse'}`}></span>
          {isIdle ? 'Offline' : 'Processing'}
        </span>
      </div>

      {/* Futuristic CPU Core Box */}
      <div className="relative flex-1 w-full flex flex-col items-center justify-center">
        {/* Neon Background Grids */}
        <div className="absolute inset-0 bg-slate-950/40 rounded-xl overflow-hidden border border-cyber-border">
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:14px_24px]"></div>
          {/* Neon corner brackets */}
          <div className="absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t border-l border-white/20"></div>
          <div className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t border-r border-white/20"></div>
          <div className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b border-l border-white/20"></div>
          <div className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b border-r border-white/20"></div>
        </div>

        {/* CPU core content */}
        <div className="relative z-10 flex flex-col items-center justify-center p-4 w-full">
          <AnimatePresence mode="wait">
            {isIdle ? (
              <motion.div
                key="cpu-idle"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center gap-2 py-4"
              >
                <div className="p-3.5 rounded-full bg-cyber-cardLight border border-cyber-danger/20 flex items-center justify-center shadow-[0_0_15px_rgba(255,82,82,0.1)] text-cyber-danger">
                  <Power className="w-6 h-6 animate-pulse" />
                </div>
                <div className="text-center">
                  <div className="text-xs font-bold text-cyber-danger uppercase font-mono tracking-widest text-neon-glow-danger">
                    CPU IDLE
                  </div>
                  <div className="text-[9px] text-cyber-textMuted font-mono mt-0.5">
                    No process in CPU
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`cpu-${runningProcess.id}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center gap-3 w-full"
              >
                {/* Visual links or chips */}
                <div className="flex items-center gap-1.5 bg-cyber-primary/10 border border-cyber-primary/20 px-2 py-0.5 rounded-lg text-[9px] font-bold text-cyber-primary uppercase tracking-widest animate-pulse">
                  <Zap className="w-3 h-3" />
                  Active: {runningProcess.id}
                </div>

                {/* Animated active ProcessCard */}
                <div className="animate-cpu-glow rounded-xl p-1">
                  <ProcessCard
                    process={runningProcess}
                    remainingTime={remainingTime}
                    isActive={true}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
