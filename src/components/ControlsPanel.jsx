import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import { Play, Pause, RotateCcw, SkipBack, SkipForward, FastForward } from 'lucide-react';

export default function ControlsPanel() {
  const {
    isPlaying,
    currentTick,
    maxTicks,
    speed,
    setSpeed,
    play,
    pause,
    stepForward,
    stepBackward,
    reset,
    processes
  } = useSimulation();

  // Map speed interval (ms) to multiplier label
  const getSpeedLabel = (interval) => {
    if (interval === 2000) return '0.5x';
    if (interval === 1500) return '0.75x';
    if (interval === 1000) return '1.0x';
    if (interval === 500) return '2.0x';
    if (interval === 200) return '5.0x';
    return `${Math.round(1000 / interval * 10) / 10}x`;
  };

  const speedOptions = [2000, 1500, 1000, 500, 200];

  const handleSliderChange = (e) => {
    const val = parseInt(e.target.value);
    setSpeed(val);
  };

  const isControlsDisabled = processes.length === 0;

  return (
    <div className="glass-panel rounded-2xl p-4 border border-cyber-border flex flex-col md:flex-row items-center justify-between gap-4 w-full">
      {/* Simulation status / tick counter */}
      <div className="flex flex-col items-start">
        <span className="text-[10px] text-cyber-textMuted font-mono uppercase tracking-widest">
          Timeline Progress
        </span>
        <div className="text-sm font-bold text-white flex items-center gap-1.5 font-mono">
          <span>Tick:</span>
          <span className="text-cyber-primary text-neon-glow font-black">{currentTick}</span>
          <span className="text-cyber-textMuted">/</span>
          <span className="text-cyber-textMuted">{isControlsDisabled ? 0 : maxTicks - 1}</span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-2">
        {/* Reset */}
        <button
          disabled={isControlsDisabled}
          onClick={reset}
          title="Reset Simulation"
          className="p-3 rounded-xl border border-cyber-border bg-slate-950/40 text-cyber-textMuted hover:text-white hover:border-cyber-primary/20 hover:shadow-neon-primary disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Step Back */}
        <button
          disabled={isControlsDisabled || currentTick === 0}
          onClick={stepBackward}
          title="Step Backward"
          className="p-3 rounded-xl border border-cyber-border bg-slate-950/40 text-cyber-textMuted hover:text-white hover:border-cyber-primary/20 hover:shadow-neon-primary disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        {/* Play/Pause */}
        {isPlaying ? (
          <button
            disabled={isControlsDisabled}
            onClick={pause}
            title="Pause"
            className="px-6 py-3 rounded-xl bg-cyber-warning text-cyber-bg font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-neon-warning hover:opacity-90 active:scale-[0.98] disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
          >
            <Pause className="w-4 h-4 fill-cyber-bg" />
            Pause
          </button>
        ) : (
          <button
            disabled={isControlsDisabled}
            onClick={play}
            title="Start Autoplay"
            className="px-6 py-3 rounded-xl bg-cyber-primary text-cyber-bg font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-neon-primary hover:opacity-90 active:scale-[0.98] disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
          >
            <Play className="w-4 h-4 fill-cyber-bg" />
            Start
          </button>
        )}

        {/* Step Forward */}
        <button
          disabled={isControlsDisabled || currentTick >= maxTicks - 1}
          onClick={stepForward}
          title="Step Forward"
          className="p-3 rounded-xl border border-cyber-border bg-slate-950/40 text-cyber-textMuted hover:text-white hover:border-cyber-primary/20 hover:shadow-neon-primary disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Speed Slider Option */}
      <div className="flex items-center gap-4 w-full md:w-auto">
        <div className="flex flex-col items-end hidden sm:flex">
          <span className="text-[9px] text-cyber-textMuted font-mono uppercase tracking-widest">
            Simulation Speed
          </span>
          <span className="text-xs font-bold text-cyber-primary font-mono leading-none mt-1">
            {getSpeedLabel(speed)}
          </span>
        </div>

        {/* Slider input */}
        <div className="flex items-center gap-2 bg-slate-950/50 p-2 rounded-xl border border-cyber-border flex-1 md:flex-none">
          <span className="text-[10px] text-cyber-textMuted font-mono px-1">Slow</span>
          <input
            type="range"
            min="0"
            max={speedOptions.length - 1}
            step="1"
            value={speedOptions.indexOf(speed)}
            onChange={(e) => setSpeed(speedOptions[parseInt(e.target.value)])}
            disabled={isControlsDisabled}
            className="w-24 md:w-32 h-1 bg-cyber-border rounded-lg appearance-none cursor-pointer accent-cyber-primary focus:outline-none disabled:opacity-30"
          />
          <span className="text-[10px] text-cyber-textMuted font-mono px-1">Fast</span>
        </div>
      </div>
    </div>
  );
}
