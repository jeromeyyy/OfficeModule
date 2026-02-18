'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import LiveCameraFeed from '@/components/LiveCameraFeed';
import AlertPanel from '@/components/AlertPanel';
import DashboardControls from '@/components/DashboardControls';
import { Alert } from '@/lib/mockData';

interface Camera {
  id: number;
  name: string;
  zone: string;
  status: string;
  type: string;
}

export default function LiveDashboard() {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [gridSize, setGridSize] = useState(4);
  const [showDetections, setShowDetections] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    const fetchCameras = async () => {
      try {
        const response = await fetch('http://localhost:8000/cameras');
        const data = await response.json();
        setCameras(data.cameras);
      } catch (error) {
        console.error('Failed to fetch cameras:', error);
      }
    };

    fetchCameras();
    const interval = setInterval(fetchCameras, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let ws: WebSocket;

    const connectWebSocket = () => {
      try {
        ws = new WebSocket('ws://localhost:8000/ws/alerts');

        ws.onopen = () => {
          console.log('WebSocket connected');
          setWsConnected(true);
        };

        ws.onmessage = (event) => {
          try {
            const alert = JSON.parse(event.data);
            
            const newAlert: Alert = {
              id: `alert_${Date.now()}`,
              type: alert.type === 'fire' ? 'fire' : 
                    alert.type === 'intrusion' ? 'intrusion' : 'unauthorized',
              camera: cameras.find(c => c.id === alert.camera_id)?.name || `Camera ${alert.camera_id}`,
              message: `${alert.type} detected in ${alert.zone}`,
              timestamp: new Date(alert.timestamp),
              severity: alert.type === 'fire' ? 'critical' : 'high',
            };

            setAlerts(prev => [newAlert, ...prev.slice(0, 19)]);

            if (soundEnabled) {
              const audio = new Audio('/alert-sound.mp3');
              audio.play().catch(() => {});
            }
          } catch (error) {
            console.error('Error parsing alert:', error);
          }
        };

        ws.onerror = () => setWsConnected(false);
        ws.onclose = () => {
          setWsConnected(false);
          setTimeout(connectWebSocket, 5000);
        };
      } catch (error) {
        setTimeout(connectWebSocket, 5000);
      }
    };

    connectWebSocket();
    return () => { if (ws) ws.close(); };
  }, [soundEnabled, cameras]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const displayedCameras = gridSize === 0 ? cameras : cameras.slice(0, gridSize);

  const getGridClass = () => {
    if (gridSize === 1) return 'grid-cols-1';
    if (gridSize === 4) return 'grid-cols-1 md:grid-cols-2';
    if (gridSize === 9) return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
    return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-security-dark' : 'bg-gray-100'}`}>
      <DashboardControls
        gridSize={gridSize}
        setGridSize={setGridSize}
        showDetections={showDetections}
        setShowDetections={setShowDetections}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      <div className="px-4 py-2 bg-security-darker border-b border-gray-800">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-gray-400">
              WebSocket: {wsConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <div className="text-gray-400">
            Active Cameras: {cameras.filter(c => c.status === 'streaming').length}/{cameras.length}
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-140px)]">
        <div className="flex-1 overflow-y-auto p-4">
          {cameras.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-6xl mb-4">📹</div>
                <h2 className="text-white text-2xl font-bold mb-2">No Cameras Configured</h2>
                <p className="text-gray-400">Configure cameras in config/camera_config.py</p>
              </div>
            </div>
          ) : (
            <div className={`grid ${getGridClass()} gap-4`}>
              {displayedCameras.map((camera) => (
                <LiveCameraFeed key={camera.id} camera={camera} onClick={() => {}} />
              ))}
            </div>
          )}
        </div>

        <div className="w-80 hidden lg:block">
          <AlertPanel alerts={alerts} soundEnabled={soundEnabled} />
        </div>
      </div>

      <div className="lg:hidden fixed bottom-4 right-4 z-40">
        <button className="bg-red-600 text-white px-4 py-3 rounded-full shadow-lg font-bold">
          🔔 {alerts.length}
        </button>
      </div>
    </div>
  );
}
