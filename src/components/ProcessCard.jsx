import React from 'react';
import { motion } from 'framer-motion';

export default function ProcessCard({ process, remainingTime = 0, isActive = false, isCompleted = false }) {
  const percentComplete = Math.round(((process.burstTime - remainingTime) / process.burstTime) * 100);

  return (
    <motion.div
      layoutId={`card-${process.id}`}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`relative w-28 p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all duration-300 ${
        isActive
          ? 'bg-slate-900 border-cyber-primary shadow-neon-primary'
          : isCompleted
          ? 'bg-slate-950/20 border-cyber-success/30 opacity-70'
          : 'bg-slate-950/60 border-cyber-border hover:border-cyber-primary/30'
      }`}
      style={{
        boxShadow: isActive ? `0 0 15px ${process.color}50` : undefined,
        borderColor: isActive ? process.color : undefined,
      }}
    >
      {/* Active pulse dot */}
      {isActive && (
        <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: process.color }}></span>
          <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: process.color }}></span>
        </span>
      )}

      {/* ID Header */}
      <div
        className="text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-md font-mono"
        style={{
          backgroundColor: `${process.color}15`,
          color: process.color,
          border: `1px solid ${process.color}30`,
        }}
      >
        {process.id}
      </div>

      {/* Stats details */}
      <div className="w-full text-center space-y-0.5 mt-1">
        <div className="flex justify-between text-[9px] text-cyber-textMuted font-mono">
          <span>Arr:</span>
          <span className="text-white font-bold">{process.arrivalTime}</span>
        </div>
        <div className="flex justify-between text-[9px] text-cyber-textMuted font-mono">
          <span>Burst:</span>
          <span className="text-white font-bold">{process.burstTime}</span>
        </div>
        <div className="flex justify-between text-[9px] text-cyber-textMuted font-mono">
          <span>Rem:</span>
          <span className="font-bold text-white font-mono">{remainingTime}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mt-1 border border-white/5">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: process.color }}
          animate={{ width: `${percentComplete}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <span className="text-[8px] text-cyber-textMuted font-mono">{percentComplete}% Complete</span>
    </motion.div>
  );
}
