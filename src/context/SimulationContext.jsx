import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { runFCFS } from '../algorithms/fcfs';
import { runSJF } from '../algorithms/sjf';
import { runRoundRobin } from '../algorithms/roundRobin';
import confetti from 'canvas-confetti';

const SimulationContext = createContext(null);

// Neon colors palette for processes
const PROCESS_COLORS = [
  '#00D8FF', // Cyber Cyan
  '#7C4DFF', // Neon Purple
  '#00E676', // Acid Green
  '#FFB300', // Amber Glow
  '#FF5252', // Cyber Red
  '#FF4081', // Hot Pink
  '#FF6E40', // Radioactive Orange
  '#64FFDA', // Bright Teal
];

const DEFAULT_PROCESSES = [
  { id: 'P1', arrivalTime: 0, burstTime: 6, priority: 2, color: PROCESS_COLORS[0] },
  { id: 'P2', arrivalTime: 2, burstTime: 3, priority: 1, color: PROCESS_COLORS[1] },
  { id: 'P3', arrivalTime: 4, burstTime: 4, priority: 3, color: PROCESS_COLORS[2] },
  { id: 'P4', arrivalTime: 5, burstTime: 2, priority: 4, color: PROCESS_COLORS[3] },
];

export const SimulationProvider = ({ children }) => {
  const [processes, setProcesses] = useState(DEFAULT_PROCESSES);
  const [algorithm, setAlgorithm] = useState('FCFS'); // 'FCFS', 'SJF', 'RR'
  const [timeQuantum, setTimeQuantum] = useState(2);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTick, setCurrentTick] = useState(0);
  const [speed, setSpeed] = useState(1000); // ms per tick
  const [comparisonMode, setComparisonMode] = useState(false);
  const [savedSets, setSavedSets] = useState(() => {
    const saved = localStorage.getItem('os_visualizer_saved_sets');
    return saved ? JSON.parse(saved) : [
      { id: 'set-1', name: 'Sample Set A (FCFS vs SJF Example)', processes: DEFAULT_PROCESSES },
      { id: 'set-2', name: 'Sample Set B (Convo-heavy)', processes: [
        { id: 'P1', arrivalTime: 0, burstTime: 8, priority: 1, color: PROCESS_COLORS[0] },
        { id: 'P2', arrivalTime: 1, burstTime: 2, priority: 2, color: PROCESS_COLORS[1] },
        { id: 'P3', arrivalTime: 2, burstTime: 1, priority: 3, color: PROCESS_COLORS[2] },
      ]}
    ];
  });
  const [toasts, setToasts] = useState([]);

  // Toast Helper
  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Run selected algorithm reactively
  const simulationResults = useMemo(() => {
    if (processes.length === 0) {
      return { completedProcesses: [], ganttChart: [], simulationTicks: [] };
    }
    
    switch (algorithm) {
      case 'FCFS':
        return runFCFS(processes);
      case 'SJF':
        return runSJF(processes);
      case 'RR':
        return runRoundRobin(processes, timeQuantum);
      default:
        return runFCFS(processes);
    }
  }, [processes, algorithm, timeQuantum]);

  // Compute all algorithms reactively for comparison mode
  const comparisonResults = useMemo(() => {
    if (processes.length === 0) {
      return { FCFS: null, SJF: null, RR: null };
    }
    return {
      FCFS: runFCFS(processes),
      SJF: runSJF(processes),
      RR: runRoundRobin(processes, timeQuantum),
    };
  }, [processes, timeQuantum]);

  const ticks = simulationResults.simulationTicks;
  const maxTicks = ticks.length;

  // Auto Simulation Timer Playback
  useEffect(() => {
    let timer = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentTick(prev => {
          if (prev >= maxTicks - 1) {
            setIsPlaying(false);
            clearInterval(timer);
            // Confetti and Toast when done!
            confetti({
              particleCount: 80,
              spread: 60,
              origin: { y: 0.8 },
              colors: ['#00D8FF', '#7C4DFF', '#00E676'],
            });
            addToast('Simulation completed successfully!', 'success');
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, maxTicks, speed]);

  // Playback Control Handlers
  const handlePlay = () => {
    if (processes.length === 0) {
      addToast('Add at least one process to simulate!', 'danger');
      return;
    }
    if (currentTick >= maxTicks - 1) {
      setCurrentTick(0);
    }
    setIsPlaying(true);
    addToast('Simulation started.', 'info');
  };

  const handlePause = () => {
    setIsPlaying(false);
    addToast('Simulation paused.', 'warning');
  };

  const handleStepForward = () => {
    if (processes.length === 0) return;
    setIsPlaying(false);
    setCurrentTick(prev => {
      if (prev >= maxTicks - 1) {
        addToast('Already at the end of execution.', 'warning');
        return prev;
      }
      return prev + 1;
    });
  };

  const handleStepBackward = () => {
    if (processes.length === 0) return;
    setIsPlaying(false);
    setCurrentTick(prev => {
      if (prev <= 0) {
        addToast('Already at the start of execution.', 'warning');
        return prev;
      }
      return prev - 1;
    });
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTick(0);
    addToast('Simulation reset to start state.', 'info');
  };

  // Process Management
  const addProcess = (newProcess) => {
    if (processes.some(p => p.id.toUpperCase() === newProcess.id.toUpperCase())) {
      addToast(`Process ${newProcess.id.toUpperCase()} already exists!`, 'danger');
      return;
    }
    const colorIndex = processes.length % PROCESS_COLORS.length;
    const processToAdd = {
      id: newProcess.id.toUpperCase(),
      arrivalTime: Math.max(0, parseInt(newProcess.arrivalTime) || 0),
      burstTime: Math.max(1, parseInt(newProcess.burstTime) || 1),
      priority: Math.max(1, parseInt(newProcess.priority) || 1),
      color: PROCESS_COLORS[colorIndex],
    };
    setProcesses(prev => [...prev, processToAdd]);
    setCurrentTick(0);
    setIsPlaying(false);
    addToast(`Process ${processToAdd.id} added.`, 'success');
  };

  const removeProcess = (id) => {
    setProcesses(prev => prev.filter(p => p.id !== id));
    setCurrentTick(0);
    setIsPlaying(false);
    addToast(`Process ${id} removed.`, 'warning');
  };

  const clearAllProcesses = () => {
    setProcesses([]);
    setCurrentTick(0);
    setIsPlaying(false);
    addToast('All processes cleared.', 'warning');
  };

  const generateRandomProcesses = () => {
    const size = Math.floor(Math.random() * 3) + 3; // 3 to 5 processes
    const newProcesses = [];
    for (let i = 0; i < size; i++) {
      newProcesses.push({
        id: `P${i + 1}`,
        arrivalTime: Math.floor(Math.random() * 6), // 0 to 5 arrival time
        burstTime: Math.floor(Math.random() * 8) + 1, // 1 to 8 burst time
        priority: Math.floor(Math.random() * 5) + 1, // 1 to 5 priority
        color: PROCESS_COLORS[i % PROCESS_COLORS.length],
      });
    }
    setProcesses(newProcesses);
    setCurrentTick(0);
    setIsPlaying(false);
    addToast('Random processes generated.', 'success');
  };

  // Saved Sets IO
  const saveCurrentSet = (name) => {
    if (!name.trim()) {
      addToast('Enter a name for the set.', 'danger');
      return;
    }
    const newSet = {
      id: 'set-' + Date.now(),
      name: name.trim(),
      processes: [...processes],
    };
    const updated = [...savedSets, newSet];
    setSavedSets(updated);
    localStorage.setItem('os_visualizer_saved_sets', JSON.stringify(updated));
    addToast(`Process set "${name}" saved!`, 'success');
  };

  const loadSet = (setId) => {
    const set = savedSets.find(s => s.id === setId);
    if (set) {
      setProcesses(set.processes);
      setCurrentTick(0);
      setIsPlaying(false);
      addToast(`Loaded "${set.name}".`, 'success');
    }
  };

  const deleteSet = (setId) => {
    const updated = savedSets.filter(s => s.id !== setId);
    setSavedSets(updated);
    localStorage.setItem('os_visualizer_saved_sets', JSON.stringify(updated));
    addToast('Saved process set deleted.', 'warning');
  };

  // Context value bundle
  const value = {
    processes,
    setProcesses,
    algorithm,
    setAlgorithm,
    timeQuantum,
    setTimeQuantum,
    isPlaying,
    currentTick,
    setCurrentTick,
    speed,
    setSpeed,
    comparisonMode,
    setComparisonMode,
    toasts,
    addToast,
    removeToast,
    simulationResults,
    comparisonResults,
    maxTicks,
    play: handlePlay,
    pause: handlePause,
    stepForward: handleStepForward,
    stepBackward: handleStepBackward,
    reset: handleReset,
    addProcess,
    removeProcess,
    clearAll: clearAllProcesses,
    generateRandom: generateRandomProcesses,
    savedSets,
    saveCurrentSet,
    loadSet,
    deleteSet,
  };

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const context = useContext(SimulationContext);
  if (!context) {
    throw new Error('useSimulation must be used within a SimulationProvider');
  }
  return context;
};
