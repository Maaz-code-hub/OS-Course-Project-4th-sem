/**
 * SJF (Shortest Job First - Non-preemptive) Scheduling Algorithm
 * Pre-computes turnaround time, waiting time, Gantt chart, and unit-by-unit simulation ticks.
 */
export function runSJF(processes) {
  const sorted = [...processes].map(p => ({
    ...p,
    remainingTime: p.burstTime,
    finishTime: 0,
    turnaroundTime: 0,
    waitingTime: 0,
    startTime: -1,
  }));

  const completedProcesses = [];
  const ganttChart = [];
  const simulationTicks = [];

  let currentTime = 0;
  let activeProcess = null;
  
  // Ready queue contains processes that have arrived but not started yet
  // For SJF, we keep it sorted by burstTime, then arrivalTime, then ID
  let readyQueue = [];
  const completedIds = new Set();
  const arrivedIds = new Set();

  const getRemainingTimes = (currTime, active) => {
    const rem = {};
    for (const p of processes) {
      const sp = sorted.find(x => x.id === p.id);
      if (sp) {
        if (completedIds.has(sp.id)) {
          rem[sp.id] = 0;
        } else if (active && active.id === sp.id) {
          rem[sp.id] = active.remainingTime;
        } else {
          rem[sp.id] = sp.remainingTime;
        }
      } else {
        rem[p.id] = p.burstTime;
      }
    }
    return rem;
  };

  const totalProcesses = sorted.length;
  if (totalProcesses === 0) {
    return { completedProcesses: [], ganttChart: [], simulationTicks: [] };
  }

  const sortReadyQueue = (queue) => {
    return [...queue].sort((a, b) => {
      if (a.burstTime !== b.burstTime) {
        return a.burstTime - b.burstTime;
      }
      if (a.arrivalTime !== b.arrivalTime) {
        return a.arrivalTime - b.arrivalTime;
      }
      return a.id.localeCompare(b.id);
    });
  };

  while (completedProcesses.length < totalProcesses) {
    // 1. Add arrived processes to ready queue
    const newArrivals = sorted.filter(
      p => p.arrivalTime === currentTime && !arrivedIds.has(p.id)
    );
    for (const p of newArrivals) {
      readyQueue.push(p);
      arrivedIds.add(p.id);
    }
    
    // Always keep ready queue sorted for SJF
    readyQueue = sortReadyQueue(readyQueue);

    let log = "";
    
    // 2. Select shortest job if no active process
    if (!activeProcess && readyQueue.length > 0) {
      activeProcess = readyQueue.shift();
      if (activeProcess.startTime === -1) {
        activeProcess.startTime = currentTime;
      }
      log = `Process ${activeProcess.id} has the shortest burst time (${activeProcess.burstTime}) in the Ready Queue. Selecting it for CPU execution.`;
    } else if (!activeProcess) {
      log = "CPU is idle. Waiting for processes to arrive.";
    } else {
      log = `Process ${activeProcess.id} is executing non-preemptively (Remaining Time = ${activeProcess.remainingTime}).`;
    }

    if (newArrivals.length > 0) {
      const arrivedNames = newArrivals.map(p => p.id).join(", ");
      log += ` Process ${arrivedNames} arrived and joined the Ready Queue.`;
    }

    // Save tick state BEFORE executing this unit of time [currentTime, currentTime + 1]
    simulationTicks.push({
      time: currentTime,
      runningProcessId: activeProcess ? activeProcess.id : null,
      readyQueue: readyQueue.map(p => p.id),
      completedIds: [...completedIds],
      remainingTimes: getRemainingTimes(currentTime, activeProcess),
      log: log
    });

    // 3. Execute active process for 1 unit of time
    if (activeProcess) {
      const lastBlock = ganttChart[ganttChart.length - 1];
      if (lastBlock && lastBlock.processId === activeProcess.id) {
        lastBlock.endTime += 1;
      } else {
        ganttChart.push({
          id: `g-${ganttChart.length}`,
          processId: activeProcess.id,
          startTime: currentTime,
          endTime: currentTime + 1
        });
      }

      activeProcess.remainingTime -= 1;

      // Check if finished
      if (activeProcess.remainingTime === 0) {
        activeProcess.finishTime = currentTime + 1;
        activeProcess.turnaroundTime = activeProcess.finishTime - activeProcess.arrivalTime;
        activeProcess.waitingTime = activeProcess.turnaroundTime - activeProcess.burstTime;
        
        completedProcesses.push({ ...activeProcess });
        completedIds.add(activeProcess.id);
        activeProcess = null;
      }
    } else {
      // CPU is idle
      const lastBlock = ganttChart[ganttChart.length - 1];
      if (lastBlock && lastBlock.processId === "idle") {
        lastBlock.endTime += 1;
      } else {
        ganttChart.push({
          id: `g-${ganttChart.length}`,
          processId: "idle",
          startTime: currentTime,
          endTime: currentTime + 1
        });
      }
    }

    currentTime += 1;
  }

  // Add final completed tick
  simulationTicks.push({
    time: currentTime,
    runningProcessId: null,
    readyQueue: [],
    completedIds: [...completedIds],
    remainingTimes: getRemainingTimes(currentTime, null),
    log: "All processes have completed. SJF simulation finalized!"
  });

  return {
    completedProcesses: completedProcesses.sort((a, b) => a.id.localeCompare(b.id)),
    ganttChart,
    simulationTicks
  };
}
