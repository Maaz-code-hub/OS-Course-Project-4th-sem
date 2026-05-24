import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import { Trophy, Info, Zap, Calendar, AlertTriangle } from 'lucide-react';

export default function ComparisonMode() {
  const { processes, comparisonResults, timeQuantum } = useSimulation();

  if (processes.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 border border-cyber-border min-h-[300px] flex flex-col items-center justify-center text-center text-cyber-textMuted">
        <AlertTriangle className="w-10 h-10 opacity-20 mb-3 text-cyber-warning animate-bounce" />
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">No Processes Loaded</h3>
        <p className="text-xs max-w-[300px]">
          Please add processes in the left registry panel first to see comparisons.
        </p>
      </div>
    );
  }

  // Extract results
  const fcfsRes = comparisonResults.FCFS;
  const sjfRes = comparisonResults.SJF;
  const rrRes = comparisonResults.RR;

  const getMetrics = (res) => {
    if (!res || !res.completedProcesses || res.completedProcesses.length === 0) {
      return { awt: 0, atat: 0, cpuUtil: 0, throughput: 0, totalTime: 0 };
    }
    const completed = res.completedProcesses;
    const gantt = res.ganttChart;
    const n = completed.length;
    const awt = completed.reduce((acc, p) => acc + p.waitingTime, 0) / n;
    const atat = completed.reduce((acc, p) => acc + p.turnaroundTime, 0) / n;
    
    const totalTime = gantt.length > 0 ? gantt[gantt.length - 1].endTime : 0;
    const totalBurst = processes.reduce((acc, p) => acc + p.burstTime, 0);
    const cpuUtil = totalTime > 0 ? (totalBurst / totalTime) * 100 : 0;
    const throughput = totalTime > 0 ? n / totalTime : 0;

    return {
      awt: parseFloat(awt.toFixed(2)),
      atat: parseFloat(atat.toFixed(2)),
      cpuUtil: parseFloat(cpuUtil.toFixed(1)),
      throughput: parseFloat(throughput.toFixed(3)),
      totalTime
    };
  };

  const fcfsMetrics = getMetrics(fcfsRes);
  const sjfMetrics = getMetrics(sjfRes);
  const rrMetrics = getMetrics(rrRes);

  // Prepare chart data
  const chartData = [
    {
      name: 'FCFS',
      'Avg Waiting Time': fcfsMetrics.awt,
      'Avg Turnaround Time': fcfsMetrics.atat,
    },
    {
      name: 'SJF (Non-Pre)',
      'Avg Waiting Time': sjfMetrics.awt,
      'Avg Turnaround Time': sjfMetrics.atat,
    },
    {
      name: `Round Robin (q=${timeQuantum})`,
      'Avg Waiting Time': rrMetrics.awt,
      'Avg Turnaround Time': rrMetrics.atat,
    },
  ];

  // Determine winner (lowest Average Waiting Time)
  const metricsList = [
    { name: 'First-Come First-Served', awt: fcfsMetrics.awt, key: 'FCFS' },
    { name: 'Shortest Job First', awt: sjfMetrics.awt, key: 'SJF' },
    { name: `Round Robin (q=${timeQuantum})`, awt: rrMetrics.awt, key: 'RR' },
  ];
  
  const winner = metricsList.reduce((prev, curr) => (curr.awt < prev.awt ? curr : prev), metricsList[0]);

  // Mini Gantt Timeline renderer for comparison
  const renderMiniGantt = (title, data) => {
    if (!data || !data.ganttChart) return null;
    const ganttList = data.ganttChart;
    const totalTimeVal = ganttList.length > 0 ? ganttList[ganttList.length - 1].endTime : 0;
    
    return (
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-[10px] font-mono text-cyber-textMuted px-1">
          <span className="font-bold text-white uppercase">{title}</span>
          <span>Time Span: {totalTimeVal}s</span>
        </div>
        <div className="relative flex h-8 rounded-lg overflow-hidden border border-cyber-border bg-slate-950/40">
          {ganttList.map((block, idx) => {
            const process = processes.find(p => p.id === block.processId);
            const duration = block.endTime - block.startTime;
            const isIdle = block.processId === 'idle';
            const color = isIdle ? '#1e293b' : (process?.color || '#3b82f6');
            const pctWidth = (duration / totalTimeVal) * 100;

            return (
              <div
                key={idx}
                className="h-full border-r border-cyber-border/20 flex flex-col items-center justify-center text-[8px] font-mono font-bold"
                style={{
                  width: `${pctWidth}%`,
                  backgroundColor: isIdle ? 'rgba(30, 41, 59, 0.15)' : `${color}18`,
                  borderLeft: isIdle ? undefined : `2.5px solid ${color}`,
                  color: isIdle ? '#475569' : color
                }}
              >
                <span>{block.processId}</span>
                <span className="text-[6px] opacity-75">{block.startTime}-{block.endTime}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 w-full">
      {/* Top Banner Recommendation */}
      <div className="glass-panel rounded-2xl p-5 border border-cyber-success/20 bg-gradient-to-r from-cyber-success/5 to-transparent flex flex-col sm:flex-row items-center gap-4">
        <div className="p-3 rounded-xl bg-cyber-success/15 border border-cyber-success/30 shadow-neon-success flex-shrink-0 text-cyber-success">
          <Trophy className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Scheduler Recommendation Summary
          </h3>
          <p className="text-xs text-cyber-textMuted leading-relaxed mt-1">
            Based on the current process load, <strong className="text-cyber-success text-neon-glow-success">{winner.name}</strong> is the most efficient scheduler, yielding the lowest Average Waiting Time of <strong className="text-white font-mono">{winner.awt}s</strong>.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Comparison Chart */}
        <div className="glass-panel rounded-2xl p-5 border border-cyber-border flex flex-col h-[320px]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-2">
            <span className="w-1.5 h-3 bg-cyber-primary rounded-full"></span>
            Performance Metrics Chart
          </h3>
          <div className="flex-1 w-full text-xs min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: 'rgba(11, 16, 32, 0.95)',
                    borderColor: 'rgba(0, 216, 255, 0.3)',
                    borderRadius: '8px',
                    color: '#fff',
                    fontFamily: 'Outfit, sans-serif',
                  }}
                />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ paddingTop: '8px' }} />
                <Bar dataKey="Avg Waiting Time" fill="#00D8FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Avg Turnaround Time" fill="#7C4DFF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Comparison Details Table */}
        <div className="glass-panel rounded-2xl p-5 border border-cyber-border flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-3 bg-cyber-secondary rounded-full"></span>
              Scheduler Summary Stats
            </h3>
            <div className="overflow-x-auto border border-cyber-border rounded-xl bg-slate-950/20">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950/80 border-b border-cyber-border text-cyber-textMuted uppercase font-mono text-[8px] tracking-wider">
                    <th className="p-2.5">Algorithm</th>
                    <th className="p-2.5">Avg WT</th>
                    <th className="p-2.5">Avg TAT</th>
                    <th className="p-2.5">CPU Util</th>
                    <th className="p-2.5">Throughput</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyber-border/40 font-mono text-[11px]">
                  {/* FCFS */}
                  <tr className={`hover:bg-cyber-cardLight ${winner.key === 'FCFS' ? 'bg-cyber-success/5' : ''}`}>
                    <td className="p-2.5 font-bold text-white flex items-center gap-1.5">
                      {winner.key === 'FCFS' && <Trophy className="w-3.5 h-3.5 text-cyber-success" />}
                      FCFS
                    </td>
                    <td className="p-2.5 text-cyber-primary">{fcfsMetrics.awt}s</td>
                    <td className="p-2.5 text-cyber-secondary">{fcfsMetrics.atat}s</td>
                    <td className="p-2.5 text-cyber-success">{fcfsMetrics.cpuUtil}%</td>
                    <td className="p-2.5 text-cyber-warning">{fcfsMetrics.throughput}/s</td>
                  </tr>
                  {/* SJF */}
                  <tr className={`hover:bg-cyber-cardLight ${winner.key === 'SJF' ? 'bg-cyber-success/5' : ''}`}>
                    <td className="p-2.5 font-bold text-white flex items-center gap-1.5">
                      {winner.key === 'SJF' && <Trophy className="w-3.5 h-3.5 text-cyber-success" />}
                      SJF (Non-pre)
                    </td>
                    <td className="p-2.5 text-cyber-primary">{sjfMetrics.awt}s</td>
                    <td className="p-2.5 text-cyber-secondary">{sjfMetrics.atat}s</td>
                    <td className="p-2.5 text-cyber-success">{sjfMetrics.cpuUtil}%</td>
                    <td className="p-2.5 text-cyber-warning">{sjfMetrics.throughput}/s</td>
                  </tr>
                  {/* RR */}
                  <tr className={`hover:bg-cyber-cardLight ${winner.key === 'RR' ? 'bg-cyber-success/5' : ''}`}>
                    <td className="p-2.5 font-bold text-white flex items-center gap-1.5">
                      {winner.key === 'RR' && <Trophy className="w-3.5 h-3.5 text-cyber-success" />}
                      Round Robin
                    </td>
                    <td className="p-2.5 text-cyber-primary">{rrMetrics.awt}s</td>
                    <td className="p-2.5 text-cyber-secondary">{rrMetrics.atat}s</td>
                    <td className="p-2.5 text-cyber-success">{rrMetrics.cpuUtil}%</td>
                    <td className="p-2.5 text-cyber-warning">{rrMetrics.throughput}/s</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-cyber-primary/20 bg-cyber-primary/5 mt-4 text-[10px] text-cyber-textMuted leading-relaxed">
            <Info className="w-4 h-4 text-cyber-primary flex-shrink-0 mt-0.5" />
            <p>
              Note: <strong>CPU Utilization</strong> represents the percentage of active execution duration vs total elapsed time (including idle gaps). 
              <strong> Throughput</strong> represents processes completed per time unit.
            </p>
          </div>
        </div>
      </div>

      {/* Stacked mini timelines */}
      <div className="glass-panel rounded-2xl p-5 border border-cyber-border space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-cyber-primary" />
          Stacked Timeline Comparison
        </h3>
        <div className="space-y-4">
          {renderMiniGantt('First-Come, First-Served', fcfsRes)}
          {renderMiniGantt('Shortest Job First', sjfRes)}
          {renderMiniGantt(`Round Robin (Time Quantum = ${timeQuantum}s)`, rrRes)}
        </div>
      </div>
    </div>
  );
}
