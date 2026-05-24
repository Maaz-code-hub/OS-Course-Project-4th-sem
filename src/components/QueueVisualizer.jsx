import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import ProcessCard from './ProcessCard';
import { ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function QueueVisualizer() {
  const { processes, currentTick, simulationResults } = useSimulation();
  
  const tickState = simulationResults.simulationTicks?.[currentTick] || {
    readyQueue: [],
    remainingTimes: {},
  };

  const queueItems = tickState.readyQueue.map(id => {
    const process = processes.find(p => p.id === id);
    const remainingTime = tickState.remainingTimes[id] ?? (process?.burstTime || 0);
    return { process, remainingTime };
  }).filter(item => item.process !== undefined);

  return (
    <div className="glass-panel rounded-2xl p-5 border border-cyber-border flex-1 flex flex-col min-h-[160px]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyber-primary animate-ping"></span>
          Ready Queue (FIFO)
        </h3>
        <span className="text-[9px] font-mono text-cyber-textMuted uppercase">
          Queue Size: {queueItems.length}
        </span>
      </div>

      {/* Assembly line visual container */}
      <div className="relative flex-1 flex items-center justify-start border border-dashed border-cyber-border/40 rounded-xl bg-slate-950/20 p-4 overflow-x-auto min-h-[110px] custom-scrollbar">
        <AnimatePresence mode="popLayout" initial={false}>
          {queueItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex items-center justify-center text-center text-xs text-cyber-textMuted font-mono"
            >
              Queue is empty.
            </motion.div>
          ) : (
            <div className="flex items-center gap-3">
              {queueItems.map(({ process, remainingTime }, index) => (
                <div key={process.id} className="relative flex items-center">
                  {/* Position Labels (Head / Tail) */}
                  {index === 0 && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[8px] font-bold text-cyber-primary uppercase tracking-widest bg-cyber-primary/10 border border-cyber-primary/20 px-1 rounded">
                      Head
                    </span>
                  )}
                  {index === queueItems.length - 1 && queueItems.length > 1 && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[8px] font-bold text-cyber-secondary uppercase tracking-widest bg-cyber-secondary/10 border border-cyber-secondary/20 px-1 rounded">
                      Tail
                    </span>
                  )}

                  {/* Process Card */}
                  <ProcessCard
                    process={process}
                    remainingTime={remainingTime}
                  />

                  {/* Connected arrow to show direction of flow */}
                  {index < queueItems.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-cyber-textMuted/40 mx-1 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
