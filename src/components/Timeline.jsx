import React, { useEffect, useRef } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { Terminal, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Timeline() {
  const { currentTick, simulationResults, processes } = useSimulation();
  const logContainerRef = useRef(null);

  const ticks = simulationResults.simulationTicks || [];
  // Grab logs up to current tick
  const activeTicks = ticks.slice(0, currentTick + 1);

  // Auto-scroll to bottom of logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [activeTicks.length]);

  return (
    <div className="glass-panel rounded-2xl p-5 border border-cyber-border flex-1 flex flex-col min-h-[220px]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyber-primary" />
          Step-by-Step Execution Log
        </h3>
        <span className="text-[9px] font-mono text-cyber-textMuted uppercase">
          Steps: {activeTicks.length} / {ticks.length}
        </span>
      </div>

      {/* Terminal log window */}
      <div
        ref={logContainerRef}
        className="flex-1 overflow-y-auto max-h-[160px] bg-slate-950/60 border border-cyber-border rounded-xl p-3 font-mono text-xs text-cyber-textMuted space-y-2.5 custom-scrollbar"
      >
        <AnimatePresence initial={false}>
          {activeTicks.length === 0 ? (
            <div className="h-full flex items-center justify-center text-center text-cyber-textMuted text-[11px]">
              &gt;_ Press "Start" or "Step Forward" to begin execution logging.
            </div>
          ) : (
            activeTicks.map((tick, index) => {
              const isLatest = index === activeTicks.length - 1;
              const hasCompleted = tick.log.includes('completed') || tick.log.includes('finalized');

              return (
                <motion.div
                  key={tick.time}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.15 }}
                  className={`flex items-start gap-1 leading-relaxed ${
                    isLatest
                      ? hasCompleted
                        ? 'text-cyber-success text-neon-glow-success font-semibold'
                        : 'text-cyber-primary text-neon-glow font-semibold'
                      : 'opacity-65 text-slate-400'
                  }`}
                >
                  <ChevronRight className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${isLatest ? 'animate-pulse' : ''}`} />
                  <div>
                    <span className="text-white/60 font-bold mr-1.5">[t={tick.time}]</span>
                    <span>{tick.log}</span>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
