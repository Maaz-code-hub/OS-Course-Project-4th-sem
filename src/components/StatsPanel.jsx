import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import { Download, FileText, Check } from 'lucide-react';
import jsPDF from 'jspdf';

export default function StatsPanel() {
  const { processes, simulationResults, algorithm, timeQuantum, addToast } = useSimulation();

  const completed = simulationResults.completedProcesses || [];
  const gantt = simulationResults.ganttChart || [];
  const totalTime = gantt.length > 0 ? gantt[gantt.length - 1].endTime : 0;

  // Compute stats
  const count = completed.length;
  const avgWT = count > 0 ? (completed.reduce((acc, p) => acc + p.waitingTime, 0) / count).toFixed(2) : '0.00';
  const avgTAT = count > 0 ? (completed.reduce((acc, p) => acc + p.turnaroundTime, 0) / count).toFixed(2) : '0.00';

  // CPU Utilization
  const totalBurst = processes.reduce((acc, p) => acc + p.burstTime, 0);
  const cpuUtilization = totalTime > 0 ? ((totalBurst / totalTime) * 100).toFixed(1) : '0.0';
  const throughput = totalTime > 0 ? (count / totalTime).toFixed(3) : '0.000';

  // Export JSON Config
  const exportJSON = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(processes, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `os_scheduler_config_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      addToast('Process configuration exported as JSON.', 'success');
    } catch (err) {
      addToast('Failed to export JSON.', 'danger');
    }
  };

  // Export PDF Report using jsPDF
  const exportPDF = () => {
    try {
      const doc = new jsPDF();
      const pageHeight = doc.internal.pageSize.height;
      
      // Document Theme Colors
      doc.setFillColor(11, 16, 32); // Deep Navy Dark background header
      doc.rect(0, 0, 210, 45, 'F');
      
      // Header
      doc.setTextColor(0, 216, 255); // Cyan Neon text
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('OS ALGORITHM VISUALIZER', 15, 20);
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      doc.text('CPU SCHEDULING SIMULATION REPORT', 15, 30);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 150, 30);
      
      // Section: Params
      doc.setTextColor(11, 16, 32);
      doc.setFontSize(14);
      doc.setFont('Helvetica', 'bold');
      doc.text('Simulation Parameters', 15, 55);
      
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      doc.text(`Algorithm: ${algorithm}`, 15, 63);
      if (algorithm === 'RR') {
        doc.text(`Time Quantum: ${timeQuantum}s`, 80, 63);
      }
      doc.text(`Total Processes: ${processes.length}`, 140, 63);
      
      // Divider
      doc.setDrawColor(229, 228, 231);
      doc.line(15, 68, 195, 68);
      
      // Section: Stats Grid
      doc.setFontSize(14);
      doc.setFont('Helvetica', 'bold');
      doc.text('Performance Summary', 15, 78);
      
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      doc.text(`Average Waiting Time: ${avgWT}s`, 15, 86);
      doc.text(`Average Turnaround Time: ${avgTAT}s`, 100, 86);
      doc.text(`CPU Utilization: ${cpuUtilization}%`, 15, 94);
      doc.text(`Throughput: ${throughput} processes/s`, 100, 94);
      doc.text(`Total Execution Duration: ${totalTime}s`, 15, 102);

      doc.line(15, 107, 195, 107);
      
      // Section: Process Table
      doc.setFontSize(14);
      doc.setFont('Helvetica', 'bold');
      doc.text('Process Execution Metrics', 15, 117);
      
      // Table Header
      let y = 125;
      doc.setFillColor(244, 243, 236);
      doc.rect(15, y, 180, 8, 'F');
      
      doc.setFontSize(9);
      doc.setTextColor(0, 0, 0);
      doc.setFont('Helvetica', 'bold');
      doc.text('Process ID', 20, y + 5);
      doc.text('Arrival (AT)', 50, y + 5);
      doc.text('Burst (BT)', 80, y + 5);
      doc.text('Finish (FT)', 110, y + 5);
      doc.text('Turnaround (TAT)', 140, y + 5);
      doc.text('Waiting (WT)', 170, y + 5);
      
      // Table Rows
      doc.setFont('Helvetica', 'normal');
      completed.forEach((p, idx) => {
        y += 8;
        if (idx % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(15, y, 180, 8, 'F');
        }
        doc.text(p.id, 20, y + 5);
        doc.text(String(p.arrivalTime), 50, y + 5);
        doc.text(String(p.burstTime), 80, y + 5);
        doc.text(String(p.finishTime), 110, y + 5);
        doc.text(String(p.turnaroundTime), 140, y + 5);
        doc.text(String(p.waitingTime), 170, y + 5);
      });
      
      // Section: Gantt Chart Flow
      y += 18;
      doc.setTextColor(11, 16, 32);
      doc.setFontSize(14);
      doc.setFont('Helvetica', 'bold');
      doc.text('Gantt Chart Sequence', 15, y);
      
      y += 6;
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      const ganttStr = gantt.map(g => `${g.processId} [${g.startTime}-${g.endTime}]`).join(' → ');
      
      // Wrap text for Gantt Chart string if long
      const splitGantt = doc.splitTextToSize(ganttStr, 175);
      doc.text(splitGantt, 15, y);
      
      // Save document
      doc.save(`os_scheduler_report_${algorithm}.pdf`);
      addToast('Performance report downloaded as PDF.', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to export PDF.', 'danger');
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-5 border border-cyber-border w-full flex flex-col gap-6">
      {/* Header and exports */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
          <span className="w-1.5 h-3 bg-cyber-success rounded-full"></span>
          Statistics & Calculations
        </h3>
        <div className="flex gap-2">
          <button
            onClick={exportJSON}
            disabled={processes.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cyber-border bg-cyber-cardLight text-cyber-textMuted text-xs font-semibold hover:text-white hover:border-cyber-primary/30 disabled:opacity-40 disabled:pointer-events-none transition-all duration-200"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          
          <button
            onClick={exportPDF}
            disabled={completed.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cyber-border bg-cyber-cardLight text-cyber-textMuted text-xs font-semibold hover:text-white hover:border-cyber-success/30 disabled:opacity-40 disabled:pointer-events-none transition-all duration-200"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF Report</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* AWT */}
        <div className="p-4 rounded-xl border border-cyber-border bg-slate-950/30 flex flex-col items-center text-center">
          <span className="text-[9px] text-cyber-textMuted font-mono uppercase tracking-widest">
            Avg Waiting Time
          </span>
          <span className="text-xl font-black text-cyber-primary text-neon-glow font-mono mt-1">
            {avgWT}s
          </span>
        </div>

        {/* ATAT */}
        <div className="p-4 rounded-xl border border-cyber-border bg-slate-950/30 flex flex-col items-center text-center">
          <span className="text-[9px] text-cyber-textMuted font-mono uppercase tracking-widest">
            Avg Turnaround Time
          </span>
          <span className="text-xl font-black text-cyber-secondary text-neon-glow-secondary font-mono mt-1">
            {avgTAT}s
          </span>
        </div>

        {/* CPU Util */}
        <div className="p-4 rounded-xl border border-cyber-border bg-slate-950/30 flex flex-col items-center text-center">
          <span className="text-[9px] text-cyber-textMuted font-mono uppercase tracking-widest">
            CPU Utilization
          </span>
          <span className="text-xl font-black text-cyber-success text-neon-glow-success font-mono mt-1">
            {cpuUtilization}%
          </span>
        </div>

        {/* Throughput */}
        <div className="p-4 rounded-xl border border-cyber-border bg-slate-950/30 flex flex-col items-center text-center">
          <span className="text-[9px] text-cyber-textMuted font-mono uppercase tracking-widest">
            Throughput
          </span>
          <span className="text-xl font-black text-cyber-warning text-neon-glow-warning font-mono mt-1">
            {throughput}/s
          </span>
        </div>
      </div>

      {/* Execution Tables */}
      <div className="overflow-x-auto border border-cyber-border rounded-xl bg-slate-950/20">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-950/80 border-b border-cyber-border text-cyber-textMuted uppercase font-mono text-[9px] tracking-wider">
              <th className="p-3">Process</th>
              <th className="p-3">Arrival Time</th>
              <th className="p-3">Burst Time</th>
              <th className="p-3">Finish Time</th>
              <th className="p-3">Turnaround Time</th>
              <th className="p-3">Waiting Time</th>
              <th className="p-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cyber-border/40 font-mono">
            {processes.map((p) => {
              const pData = completed.find((x) => x.id === p.id);
              const isFinished = !!pData;

              return (
                <tr key={p.id} className="hover:bg-cyber-cardLight transition-all duration-150">
                  <td className="p-3 font-bold flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-sm shadow-md"
                      style={{ backgroundColor: p.color }}
                    ></div>
                    <span className="text-white">{p.id}</span>
                  </td>
                  <td className="p-3 text-cyber-text">{p.arrivalTime}s</td>
                  <td className="p-3 text-cyber-text">{p.burstTime}s</td>
                  <td className="p-3 font-semibold">
                    {isFinished ? `${pData.finishTime}s` : <span className="text-cyber-textMuted">-</span>}
                  </td>
                  <td className="p-3 font-semibold">
                    {isFinished ? (
                      <span className="text-cyber-secondary">{pData.turnaroundTime}s</span>
                    ) : (
                      <span className="text-cyber-textMuted">-</span>
                    )}
                  </td>
                  <td className="p-3 font-semibold">
                    {isFinished ? (
                      <span className="text-cyber-primary">{pData.waitingTime}s</span>
                    ) : (
                      <span className="text-cyber-textMuted">-</span>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    {isFinished ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyber-success/15 border border-cyber-success/30 text-[9px] text-cyber-success uppercase font-semibold">
                        <Check className="w-2.5 h-2.5" />
                        Done
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyber-warning/15 border border-cyber-warning/30 text-[9px] text-cyber-warning uppercase font-semibold">
                        Pending
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {processes.length === 0 && (
              <tr>
                <td colSpan="7" className="p-6 text-center text-cyber-textMuted italic font-mono text-xs">
                  No processes registered.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
