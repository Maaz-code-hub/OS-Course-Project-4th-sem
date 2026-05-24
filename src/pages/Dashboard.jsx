import React from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import QueueVisualizer from '../components/QueueVisualizer';
import CPUVisualizer from '../components/CPUVisualizer';
import ControlsPanel from '../components/ControlsPanel';
import GanttChart from '../components/GanttChart';
import StatsPanel from '../components/StatsPanel';
import Timeline from '../components/Timeline';
import ComparisonMode from '../components/ComparisonMode';
import Toast from '../components/Toast';
import { useSimulation } from '../context/SimulationContext';

export default function Dashboard() {
  const { comparisonMode } = useSimulation();

  return (
    <div className="min-h-screen flex flex-col w-full relative pb-10">
      {/* Top Navigation */}
      <Navbar />

      {/* Floating Notifications */}
      <Toast />

      {/* Dashboard Main Content area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 flex flex-col lg:flex-row gap-6">
        
        {/* Left Registry configuration side panel */}
        <Sidebar />

        {/* Center / Right main content deck */}
        <div className="flex-1 flex flex-col gap-6 min-w-0">
          {comparisonMode ? (
            /* Multi-Algorithm Comparison view */
            <ComparisonMode />
          ) : (
            /* Single Algorithm simulation view */
            <>
              {/* Ready Queue and CPU visualizer grid */}
              <div className="flex flex-col lg:flex-row gap-6 items-stretch">
                <QueueVisualizer />
                <CPUVisualizer />
              </div>

              {/* Simulation playback controller bar */}
              <ControlsPanel />

              {/* Dynamic Gantt Simulation Chart */}
              <GanttChart />

              {/* Log Timeline messages */}
              <Timeline />

              {/* Detailed TAT/WT metrics & exports table */}
              <StatsPanel />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
