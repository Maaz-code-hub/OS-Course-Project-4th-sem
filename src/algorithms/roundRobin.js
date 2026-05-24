/**
 * Round Robin (RR) Scheduling Algorithm
 * Pre-computes turnaround time, waiting time, Gantt chart, and unit-by-unit simulation ticks.
 */
export function runRoundRobin(processes, timeQuantum) {
  const tq = parseInt(timeQuantum) || 2;
  const sorted = [...processes]
    .map(p => ({
      ...p,
      remainingTime: p.burstTime,
      finishTime: 0,
      turnaroundTime: 0,
      waitingTime: 0,
      startTime: -1,
    }))
    .sort((a, b) => {
      if (a.arrivalTime !== b.arrivalTime) {
        return a.arrivalTime - b.arrivalTime;
      }
      return a.id.localeCompare(b.id);
    });

  const completedProcesses = [];
  const ganttChart = [];
  const simulationTicks = [];

  let currentTime = 0;
  let activeProcess = null;
  let currentQuantumElapsed = 0;

  const readyQueue = [];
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

  while (completedProcesses.length < totalProcesses) {
    // 1. Check for newly arrived processes at currentTime
    const newArrivals = sorted.filter(
      p => p.arrivalTime === currentTime && !arrivedIds.has(p.id)
    );
    for (const p of newArrivals) {
      readyQueue.push(p);
      arrivedIds.add(p.id);
    }

    let log = "";
    let preemptionOccurred = false;

    // 2. Check if currently active process has finished or its time quantum expired
    if (activeProcess) {
      if (activeProcess.remainingTime === 0) {
        activeProcess.finishTime = currentTime;
        activeProcess.turnaroundTime = activeProcess.finishTime - activeProcess.arrivalTime;
        activeProcess.waitingTime = activeProcess.turnaroundTime - activeProcess.burstTime;
        
        completedProcesses.push({ ...activeProcess });
        completedIds.add(activeProcess.id);
        
        log = `Process ${activeProcess.id} completed execution at t = ${currentTime}.`;
        activeProcess = null;
        currentQuantumElapsed = 0;
      } else if (currentQuantumElapsed === tq) {
        // Quantum expired! Push back to ready queue AFTER new arrivals
        readyQueue.push(activeProcess);
        log = `Process ${activeProcess.id} time quantum (${tq}s) expired. Preempted and sent to the back of the Ready Queue.`;
        preemptionOccurred = true;
        activeProcess = null;
        currentQuantumElapsed = 0;
      }
    }

    // 3. Dispatch next process if CPU is idle
    if (!activeProcess) {
      if (readyQueue.length > 0) {
        activeProcess = readyQueue.shift();
        if (activeProcess.startTime === -1) {
          activeProcess.startTime = currentTime;
        }
        
        if (preemptionOccurred) {
          log += ` Process ${activeProcess.id} is dispatched next.`;
        } else if (log !== "") {
          log += ` Process ${activeProcess.id} enters the CPU.`;
        } else {
          log = `Process ${activeProcess.id} enters the CPU and starts executing (Time Quantum = ${tq}s).`;
        }
      } else {
        if (log !== "") {
          log += " CPU is now idle.";
        } else {
          log = "CPU is idle. Waiting for processes to arrive.";
        }
      }
    } else {
      log = `Process ${activeProcess.id} continues executing (Quantum Elapsed: ${currentQuantumElapsed}/${tq}s).`;
    }

    if (newArrivals.length > 0) {
      const arrivedNames = newArrivals.map(p => p.id).join(", ");
      log += ` (Process ${arrivedNames} arrived and joined the Ready Queue)`;
    }

    // Save simulation state BEFORE execution of this tick
    simulationTicks.push({
      time: currentTime,
      runningProcessId: activeProcess ? activeProcess.id : null,
      readyQueue: readyQueue.map(p => p.id),
      completedIds: [...completedIds],
      remainingTimes: getRemainingTimes(currentTime, activeProcess),
      log: log
    });

    // 4. Run the process for 1 unit of time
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
      currentQuantumElapsed += 1;
    } else {
      // Idle slot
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

  // Finalize the last running process if it finished at the final currentTime
  if (activeProcess && activeProcess.remainingTime === 0) {
    activeProcess.finishTime = currentTime;
    activeProcess.turnaroundTime = activeProcess.finishTime - activeProcess.arrivalTime;
    activeProcess.waitingTime = activeProcess.turnaroundTime - activeProcess.burstTime;
    completedProcesses.push({ ...activeProcess });
    completedIds.add(activeProcess.id);
  }

  simulationTicks.push({
    time: currentTime,
    runningProcessId: null,
    readyQueue: [],
    completedIds: [...completedIds],
    remainingTimes: getRemainingTimes(currentTime, null),
    log: "All processes have completed. Round Robin simulation finalized!"
  });

  return {
    completedProcesses: completedProcesses.sort((a, b) => a.id.localeCompare(b.id)),
    ganttChart,
    simulationTicks
  };
}
