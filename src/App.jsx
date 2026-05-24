import React from 'react';
import { SimulationProvider } from './context/SimulationContext';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <SimulationProvider>
      <Dashboard />
    </SimulationProvider>
  );
}

export default App;
