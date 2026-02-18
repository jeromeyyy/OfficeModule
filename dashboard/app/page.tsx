'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import CameraFeed from '@/components/CameraFeed';
import AlertPanel from '@/components/AlertPanel';
import FullscreenCamera from '@/components/FullscreenCamera';
import DashboardControls from '@/components/DashboardControls';
import { cameras, mockDetections, mockAlerts, Alert, Detection } from '@/lib/mockData';

export default function Home() {
  const [gridSize, setGridSize] = useState(4);
  const [showDetections, setShowDetections] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [fullscreenCamera, setFullscreenCamera] = useState<typeof cameras[0] | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [detections, setDetections] = useState<Detection[]>(mockDetections);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const interval = setInterval(() => {
      const randomCamera = Math.floor(Math.random() * 9) + 1;
      const types: ('intrusion' | 'fire' | 'unauthorized')[] = ['intrusion', 'fire', 'unauthorized'];
      const randomType = types[Math.floor(Math.random() * types.length)];
      
      if (Math.random() > 0.7) {
        const newDetection: Detection = {
          id: `d${Date.now()}`,
          type: randomType,
          camera: `Camera ${randomCamera}`,
          bbox: {
            x: Math.random() * 60 + 10,
            y: Math.random() * 50 + 10,
            width: Math.random() * 20 + 15,
            height: Math.random() * 25 + 20,
          },
          confidence: Math.random() * 0.3 + 0.7,
          timestamp: new Date(),
        };
        
        setDetections(prev => [...prev.slice(-5), newDetection]);

        const messages = {
          fire: 'Fire hazard detected',
          unauthorized: 'Unauthorized access attempt',
          intrusion: 'Restricted area entry detected',
        };

        const newAlert: Alert = {
          id: `a${Date.now()}`,
          type: randomType,
          camera: cameras[randomCamera - 1].name,
          message: messages[randomType],
          timestamp: new Date(),
          severity: randomType === 'fire' ? 'critical' : 'high',
        };

        setAlerts(prev => [newAlert, ...prev.slice(0, 9)]);

        if (soundEnabled) {
          const audio = new Audio('/alert-sound.mp3');
          audio.play().catch(() => {});
        }
      }
    }, 8000);

    return () => clearInterval(interval);
  }, [soundEnabled]);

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

      <div className="flex h-[calc(100vh-80px)]">
        <div className="flex-1 overflow-y-auto p-4">
          <div className={`grid ${getGridClass()} gap-4`}>
            {displayedCameras.map((camera) => (
              <CameraFeed
                key={camera.id}
                camera={camera}
                detections={detections}
                showDetections={showDetections}
                onClick={() => setFullscreenCamera(camera)}
              />
            ))}
          </div>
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

      <AnimatePresence>
        {fullscreenCamera && (
          <FullscreenCamera
            camera={fullscreenCamera}
            detections={detections}
            showDetections={showDetections}
            onClose={() => setFullscreenCamera(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
