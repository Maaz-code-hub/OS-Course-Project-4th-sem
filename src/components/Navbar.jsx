import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { Cpu, Columns, BarChart2, Save, FolderOpen, Trash2, HelpCircle } from 'lucide-react';

export default function Navbar() {
  const {
    algorithm,
    setAlgorithm,
    timeQuantum,
    setTimeQuantum,
    comparisonMode,
    setComparisonMode,
    processes,
    savedSets,
    saveCurrentSet,
    loadSet,
    deleteSet,
    addToast
  } = useSimulation();

  const [setName, setSetName] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    if (processes.length === 0) {
      addToast('Cannot save empty process configuration.', 'danger');
      return;
    }
    saveCurrentSet(setName);
    setSetName('');
    setShowSaveModal(false);
  };

  return (
    <nav className="sticky top-0 z-40 w-full px-6 py-4 glass-panel border-b border-cyber-border flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur-xl">
      {/* Brand logo */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gradient-to-tr from-cyber-primary/20 to-cyber-secondary/20 border border-cyber-primary/30 shadow-neon-primary">
          <Cpu className="w-6 h-6 text-cyber-primary animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wider text-white uppercase m-0 leading-none">
            OS <span className="text-cyber-primary text-neon-glow">Algorithm</span> Visualizer
          </h1>
          <span className="text-[10px] text-cyber-textMuted uppercase font-mono tracking-widest">
            CPU Scheduler Simulator v1.0
          </span>
        </div>
      </div>

      {/* Control Area */}
      <div className="flex flex-wrap items-center justify-end gap-3 w-full md:w-auto">
        {/* Toggle Mode */}
        <button
          onClick={() => setComparisonMode(!comparisonMode)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all duration-300 ${
            comparisonMode
              ? 'bg-gradient-to-r from-cyber-primary/20 to-cyber-secondary/20 border-cyber-secondary text-white shadow-neon-secondary'
              : 'border-cyber-border bg-cyber-cardLight text-cyber-textMuted hover:border-cyber-primary/40 hover:text-white'
          }`}
        >
          {comparisonMode ? <Columns className="w-4 h-4 text-cyber-secondary" /> : <BarChart2 className="w-4 h-4 text-cyber-primary" />}
          <span>{comparisonMode ? 'Single Mode' : 'Comparison Mode'}</span>
        </button>

        {/* Algorithm Select & Quantum - Only if not in comparison mode */}
        {!comparisonMode && (
          <div className="flex items-center gap-2 bg-cyber-card rounded-xl p-1 border border-cyber-border">
            {['FCFS', 'SJF', 'RR'].map((alg) => (
              <button
                key={alg}
                onClick={() => setAlgorithm(alg)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase transition-all duration-200 ${
                  algorithm === alg
                    ? 'bg-cyber-primary text-cyber-bg font-bold shadow-neon-primary'
                    : 'text-cyber-textMuted hover:text-white'
                }`}
              >
                {alg}
              </button>
            ))}
          </div>
        )}

        {/* Time Quantum (Round Robin) */}
        {!comparisonMode && algorithm === 'RR' && (
          <div className="flex items-center gap-2 px-3 py-1 bg-cyber-card rounded-xl border border-cyber-border">
            <span className="text-[10px] text-cyber-textMuted font-mono uppercase">TQ:</span>
            <input
              type="number"
              min="1"
              max="20"
              value={timeQuantum}
              onChange={(e) => setTimeQuantum(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-10 bg-transparent text-cyber-primary text-xs font-bold text-center focus:outline-none"
            />
          </div>
        )}

        <div className="h-6 w-[1px] bg-cyber-border hidden sm:block"></div>

        {/* File Config buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSaveModal(true)}
            title="Save Current Set"
            className="p-2 rounded-xl border border-cyber-border bg-cyber-cardLight text-cyber-textMuted hover:text-cyber-success hover:border-cyber-success/30 hover:shadow-neon-success transition-all duration-200"
          >
            <Save className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowLoadModal(true)}
            title="Load Sets"
            className="p-2 rounded-xl border border-cyber-border bg-cyber-cardLight text-cyber-textMuted hover:text-cyber-primary hover:border-cyber-primary/30 hover:shadow-neon-primary transition-all duration-200"
          >
            <FolderOpen className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowHelpModal(true)}
            title="Algorithm Explanations"
            className="p-2 rounded-xl border border-cyber-border bg-cyber-cardLight text-cyber-textMuted hover:text-cyber-warning hover:border-cyber-warning/30 hover:shadow-neon-warning transition-all duration-200"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-cyber-bg/80 backdrop-blur-md p-4">
          <div className="w-full max-w-md glass-panel rounded-2xl border border-cyber-primary/30 p-6 shadow-neon-primary animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-white mb-2 uppercase tracking-wider text-neon-glow">
              Save Process Set
            </h3>
            <p className="text-xs text-cyber-textMuted mb-4">
              Enter a name to save the current {processes.length} processes configuration locally.
            </p>
            <form onSubmit={handleSave} className="space-y-4">
              <input
                type="text"
                required
                placeholder="e.g. Round Robin Case Studio"
                value={setName}
                onChange={(e) => setSetName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-cyber-border text-white text-sm focus:border-cyber-primary focus:outline-none focus:shadow-neon-primary transition-all duration-200"
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 py-2 rounded-xl border border-cyber-border text-xs font-semibold text-cyber-textMuted hover:text-white transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyber-success text-cyber-bg font-bold text-xs shadow-neon-success hover:scale-[1.02] transition-all duration-200"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Load Modal */}
      {showLoadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-cyber-bg/80 backdrop-blur-md p-4">
          <div className="w-full max-w-lg glass-panel rounded-2xl border border-cyber-primary/30 p-6 shadow-neon-primary animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider text-neon-glow">
                Load Process Set
              </h3>
              <button
                onClick={() => setShowLoadModal(false)}
                className="text-xs font-semibold text-cyber-textMuted hover:text-white"
              >
                Close
              </button>
            </div>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {savedSets.length === 0 ? (
                <div className="text-center py-6 text-cyber-textMuted text-sm font-mono">
                  No saved configurations found.
                </div>
              ) : (
                savedSets.map((set) => (
                  <div
                    key={set.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-cyber-border bg-slate-950/40 hover:border-cyber-primary/30 transition-all duration-200"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">{set.name}</div>
                      <div className="text-[10px] text-cyber-textMuted font-mono uppercase">
                        {set.processes.length} Processes | order: {set.processes.map(p => p.id).join(', ')}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          loadSet(set.id);
                          setShowLoadModal(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-cyber-primary text-cyber-bg text-xs font-bold shadow-neon-primary hover:scale-[1.02] transition-all duration-150"
                      >
                        Load
                      </button>
                      <button
                        onClick={() => deleteSet(set.id)}
                        className="p-1.5 rounded-lg border border-cyber-danger/30 text-cyber-danger hover:bg-cyber-danger/10 transition-all duration-150"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-cyber-bg/80 backdrop-blur-md p-4">
          <div className="w-full max-w-2xl glass-panel rounded-2xl border border-cyber-warning/30 p-6 shadow-neon-warning animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider text-cyber-warning text-neon-glow-secondary">
                Scheduling Algorithms Quick Guide
              </h3>
              <button
                onClick={() => setShowHelpModal(false)}
                className="text-xs font-semibold text-cyber-textMuted hover:text-white"
              >
                Close
              </button>
            </div>
            <div className="space-y-4 text-sm max-h-[400px] overflow-y-auto pr-2">
              <div className="p-3.5 rounded-xl border border-cyber-primary/20 bg-cyber-primary/5">
                <h4 className="font-bold text-cyber-primary mb-1 uppercase tracking-wide">
                  First-Come, First-Served (FCFS)
                </h4>
                <p className="text-xs text-cyber-textMuted leading-relaxed">
                  Processes are dispatched in the exact order they arrive in the ready queue. It is <strong>non-preemptive</strong>.
                  <br />
                  <span className="text-cyber-warning mt-1 block">
                    ⚠️ Gotcha: <strong>Convoy Effect</strong> occurs when short processes wait behind a long-burst process, bloating overall turnaround times.
                  </span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-cyber-secondary/20 bg-cyber-secondary/5">
                <h4 className="font-bold text-cyber-secondary mb-1 uppercase tracking-wide">
                  Shortest Job First (SJF)
                </h4>
                <p className="text-xs text-cyber-textMuted leading-relaxed">
                  Selects the process with the shortest CPU burst time from the queue. This is the <strong>non-preemptive</strong> variant.
                  <br />
                  <span className="text-cyber-success mt-1 block">
                    💡 Benefit: Proven to yield the <strong>optimal minimum average waiting time</strong> for any set of stationary processes.
                  </span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-cyber-success/20 bg-cyber-success/5">
                <h4 className="font-bold text-cyber-success mb-1 uppercase tracking-wide">
                  Round Robin (RR)
                </h4>
                <p className="text-xs text-cyber-textMuted leading-relaxed">
                  A <strong>preemptive</strong> scheduling algorithm designed for time-sharing systems. Each process is allocated a cyclic CPU time slice called a <strong>Time Quantum</strong>.
                  If the process does not finish within its quantum, it is preempted and put back at the tail of the Ready Queue.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
