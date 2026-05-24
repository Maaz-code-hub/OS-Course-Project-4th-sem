import React, { useRef, useEffect } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { motion } from 'framer-motion';
import { Calendar } from 'lucide-react';

export default function GanttChart() {
  const { processes, currentTick, simulationResults } = useSimulation();
  const timelineRef = useRef(null);

  const ganttData = simulationResults.ganttChart || [];
  
  // Calculate total execution length
  const totalTime = ganttData.length > 0 ? ganttData[ganttData.length - 1].endTime : 0;
  const UNIT_WIDTH = 45; // pixels per time unit

  // Auto-scroll timeline to follow scanline
  useEffect(() => {
    if (timelineRef.current) {
      const scrollContainer = timelineRef.current;
      const scanlinePos = currentTick * UNIT_WIDTH;
      const containerWidth = scrollContainer.clientWidth;
      const scrollPos = scrollContainer.scrollLeft;

      if (scanlinePos > scrollPos + containerWidth - 100) {
        scrollContainer.scrollTo({
          left: scanlinePos - containerWidth / 2,
          behavior: 'smooth',
        });
      } else if (scanlinePos < scrollPos) {
        scrollContainer.scrollTo({
          left: Math.max(0, scanlinePos - 100),
          behavior: 'smooth',
        });
      }
    }
  }, [currentTick]);

  if (processes.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-5 border border-cyber-border min-h-[160px] flex flex-col items-center justify-center text-center text-cyber-textMuted">
        <Calendar className="w-8 h-8 opacity-20 mb-2 text-cyber-primary" />
        <span className="text-xs font-mono">No Gantt Chart generated yet.</span>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-5 border border-cyber-border w-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
          <span className="w-1.5 h-3 bg-cyber-primary rounded-full"></span>
          Gantt Chart Simulation Timeline
        </h3>
        <div className="flex items-center gap-3 text-[10px] text-cyber-textMuted font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded bg-slate-900 border border-cyber-border"></span>
            <span>Idle CPU</span>
          </div>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-cyber-border text-white">
            Total Time: {totalTime}s
          </span>
        </div>
      </div>

      {/* Timeline scroll container */}
      <div
        ref={timelineRef}
        className="relative overflow-x-auto pb-4 pt-6 min-h-[120px] custom-scrollbar select-none"
      >
        <div
          className="relative flex h-14"
          style={{ width: `${totalTime * UNIT_WIDTH}px` }}
        >
          {/* Dynamic scanline indicator */}
          <motion.div
            className="absolute top-0 bottom-0 w-0.5 bg-cyber-danger z-20 flex flex-col items-center shadow-[0_0_10px_#FF5252]"
            animate={{ left: `${currentTick * UNIT_WIDTH}px` }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
          >
            {/* Pulsing time bubble at top of scanline */}
            <div className="absolute -top-6 px-1.5 py-0.5 rounded bg-cyber-danger text-cyber-bg text-[9px] font-black font-mono shadow-md z-30">
              {currentTick}s
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-cyber-danger animate-ping absolute -top-1"></div>
          </motion.div>

          {/* Gantt block elements */}
          {ganttData.map((block) => {
            const process = processes.find(p => p.id === block.processId);
            const duration = block.endTime - block.startTime;
            const isIdle = block.processId === 'idle';
            const color = isIdle ? '#1e293b' : (process?.color || '#3b82f6');

            return (
              <div
                key={block.id}
                className="h-full border-r border-y border-cyber-border/40 relative flex items-center justify-center flex-shrink-0 transition-all duration-300"
                style={{
                  width: `${duration * UNIT_WIDTH}px`,
                  backgroundColor: isIdle ? 'rgba(30, 41, 59, 0.2)' : `${color}15`,
                  borderLeft: `3px solid ${isIdle ? 'rgba(255,255,255,0.05)' : color}`,
                  boxShadow: !isIdle ? `inset 0 0 12px ${color}10` : undefined,
                }}
              >
                {/* Diagonal stripes on idle cpu */}
                {isIdle && (
                  <div className="absolute inset-0 opacity-5 bg-[repeating-linear-gradient(45deg,#fff,#fff_10px,transparent_10px,transparent_20px)]"></div>
                )}

                {/* Process Label */}
                <div className="flex flex-col items-center">
                  <span
                    className="text-xs font-black font-mono"
                    style={{ color: isIdle ? '#64748b' : color }}
                  >
                    {isIdle ? 'IDLE' : block.processId}
                  </span>
                  <span className="text-[8px] text-cyber-textMuted font-mono">
                    {duration}s
                  </span>
                </div>

                {/* Absolute start-marker inside the block */}
                <span className="absolute bottom-1 left-1.5 text-[8px] font-mono text-cyber-textMuted">
                  {block.startTime}
                </span>
              </div>
            );
          })}
          
          {/* Absolute final end marker */}
          {ganttData.length > 0 && (
            <span
              className="absolute bottom-1 text-[8px] font-mono text-cyber-textMuted"
              style={{ left: `${totalTime * UNIT_WIDTH - 12}px` }}
            >
              {totalTime}
            </span>
          )}
        </div>

        {/* Timeline bottom rule with tick intervals */}
        <div
          className="relative h-4 mt-2 border-t border-cyber-border/30"
          style={{ width: `${totalTime * UNIT_WIDTH}px` }}
        >
          {Array.from({ length: totalTime + 1 }).map((_, tick) => (
            <div
              key={tick}
              className="absolute top-0 flex flex-col items-center"
              style={{ left: `${tick * UNIT_WIDTH}px` }}
            >
              <div className="w-[1px] h-1.5 bg-cyber-border/40"></div>
              {tick % 2 === 0 && (
                <span className="text-[8px] text-cyber-textMuted font-mono mt-0.5">
                  {tick}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
