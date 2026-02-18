'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Alert } from '@/lib/mockData';

interface AlertPanelProps {
  alerts: Alert[];
  soundEnabled: boolean;
}

export default function AlertPanel({ alerts, soundEnabled }: AlertPanelProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-600 border-red-500';
      case 'high': return 'bg-orange-600 border-orange-500';
      case 'medium': return 'bg-yellow-600 border-yellow-500';
      default: return 'bg-blue-600 border-blue-500';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'fire': return '🔥';
      case 'unauthorized': return '🚫';
      case 'intrusion': return '⚠️';
      default: return '📹';
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  };

  return (
    <div className="h-full bg-security-darker border-l border-gray-800 flex flex-col">
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-white font-bold text-lg">Live Alerts</h2>
          {soundEnabled && (
            <span className="text-green-500 text-sm">🔊</span>
          )}
        </div>
        <p className="text-gray-400 text-sm">{alerts.length} active alerts</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence>
          {alerts.map((alert, index) => (
            <motion.div
              key={alert.id}
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -100, opacity: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`${getSeverityColor(alert.severity)} border-l-4 rounded-lg p-3 shadow-lg`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{getAlertIcon(alert.type)}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white font-semibold text-sm uppercase">
                      {alert.type}
                    </span>
                    <span className="text-xs text-gray-200">
                      {formatTime(alert.timestamp)}
                    </span>
                  </div>
                  <p className="text-white text-sm mb-1">{alert.message}</p>
                  <p className="text-gray-200 text-xs">{alert.camera}</p>
                </div>
              </div>
              {alert.severity === 'critical' && (
                <motion.div
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="mt-2 text-xs text-white font-bold"
                >
                  ⚡ IMMEDIATE ACTION REQUIRED
                </motion.div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="p-4 border-t border-gray-800">
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-sm font-semibold transition-colors">
          View All Incidents
        </button>
      </div>
    </div>
  );
}
