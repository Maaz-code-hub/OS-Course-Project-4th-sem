# OS Algorithm Visualizer

A premium, interactive web application to visualize and compare CPU Scheduling algorithms in real-time. Built with a modern, dark-mode cyber design system featuring glassmorphic components, fluid transitions, and glowing neon accents.

---

## ⚡ Live Features

### 1. Implemented Algorithms
- **First-Come, First-Served (FCFS)**: Non-preemptive scheduling based on process arrival order. Illustrates the "Convoy Effect".
- **Shortest Job First (SJF)**: Non-preemptive scheduling choosing the process with the shortest burst time. Highlights the theoretical optimal minimum average waiting time.
- **Round Robin (RR)**: Preemptive scheduling allocating cyclic execution time slices (Time Quantums) to running processes.

### 2. Interactive Simulations
- **Ready Queue assembly line**: An animated horizontal queue showing processes lined up in scheduling priority order with Head/Tail markers.
- **Glowing CPU Core Visualizer**: A dedicated block indicating process context-switches, progress, and idle ticks.
- **Animated Gantt Chart**: A detailed timeline tracking scheduling execution. Includes a vertical scanline that traces the current simulation playback position.
- **Step-by-step Execution Log**: A terminal-style logger displaying educational scheduler events in real-time.

### 3. Analytics & Exports
- **Calculation Table**: Computes Finish Time (FT), Turnaround Time (TAT), and Waiting Time (WT) per process.
- **Dynamic Metrics**: Reports Average Waiting Time (AWT), Average Turnaround Time (ATAT), CPU Utilization, and Throughput.
- **PDF Report Exporter**: Downloads a complete, professional PDF report containing parameter configurations, statistics summaries, execution tables, and Gantt charts.
- **JSON Configurations**: Save current process lists locally or export/load custom process configurations.

### 4. Comparison Dashboard
- Stacked multi-algorithm Gantt charts.
- Comparative bar charts for AWT and ATAT metrics.
- Intelligent scheduler recommendation based on active workloads.

---

## 🛠️ Technology Stack

- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS + Custom glassmorphic utilities
- **Animations**: Framer Motion
- **Charts**: Recharts
- **PDF Engine**: jsPDF

---

## 🚀 Setup & Execution

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- npm or yarn

### Installation
1. Clone the repository and navigate into the workspace:
   ```bash
   cd OS-Course-Project-4th-sem
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Run the development server locally:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
5. Preview production builds:
   ```bash
   npm run preview
   ```
