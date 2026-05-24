import React from 'react';
import { useSimulation } from '../context/SimulationContext';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, Info, X, AlertTriangle } from 'lucide-react';

export default function Toast() {
  const { toasts, removeToast } = useSimulation();

  const getToastStyles = (type) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-slate-950/90 border-cyber-success/30 shadow-neon-success',
          text: 'text-cyber-success',
          icon: <CheckCircle className="w-5 h-5 text-cyber-success" />,
        };
      case 'danger':
        return {
          bg: 'bg-slate-950/90 border-cyber-danger/30 shadow-neon-danger',
          text: 'text-cyber-danger',
          icon: <AlertCircle className="w-5 h-5 text-cyber-danger" />,
        };
      case 'warning':
        return {
          bg: 'bg-slate-950/90 border-cyber-warning/30 shadow-neon-warning',
          text: 'text-cyber-warning',
          icon: <AlertTriangle className="w-5 h-5 text-cyber-warning" />,
        };
      case 'info':
      default:
        return {
          bg: 'bg-slate-950/90 border-cyber-primary/30 shadow-neon-primary',
          text: 'text-cyber-primary',
          icon: <Info className="w-5 h-5 text-cyber-primary" />,
        };
    }
  };

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full sm:w-80">
      <AnimatePresence>
        {toasts.map((toast) => {
          const styles = getToastStyles(toast.type);
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className={`pointer-events-auto flex items-center justify-between p-4 rounded-xl border glass-panel ${styles.bg}`}
            >
              <div className="flex items-center gap-3">
                {styles.icon}
                <span className={`text-sm font-medium ${styles.text}`}>
                  {toast.message}
                </span>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-cyber-textMuted hover:text-white transition-colors duration-150 ml-2"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
