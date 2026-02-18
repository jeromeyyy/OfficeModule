'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Detection } from '@/lib/mockData';

interface FullscreenCameraProps {
  camera: { id: number; name: string; status: string; zone: string };
  detections: Detection[];
  showDetections: boolean;
  onClose: () => void;
}

export default function FullscreenCamera({ camera, detections, showDetections, onClose }: FullscreenCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLive, setIsLive] = useState(false);
  const cameraDetections = detections.filter(d => d.camera === `Camera ${camera.id}`);

  const getDetectionColor = (type: string) => {
    switch (type) {
      case 'fire': return 'border-red-500 bg-red-500/20';
      case 'intrusion': return 'border-orange-500 bg-orange-500/20';
      case 'unauthorized': return 'border-yellow-500 bg-yellow-500/20';
      default: return 'border-blue-500 bg-blue-500/20';
    }
  };

  useEffect(() => {
    const checkLiveStream = async () => {
      try {
        const response = await fetch('http://localhost:8000/camera_feed');
        if (response.ok) setIsLive(true);
      } catch (error) {
        setIsLive(false);
      }
    };
    checkLiveStream();

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black flex items-center justify-center"
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-50 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold"
      >
        ✕ Close
      </button>

      <div className="relative w-full h-full flex items-center justify-center p-8">
        <div className="relative w-full h-full max-w-7xl">
          {isLive ? (
            <img
              src="http://localhost:8000/camera_feed"
              alt={camera.name}
              className="w-full h-full object-contain"
            />
          ) : (
            <video
              ref={videoRef}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-contain"
            >
              <source src={`/sample-video-${((camera.id - 1) % 3) + 1}.mp4`} type="video/mp4" />
            </video>
          )}

          {showDetections && cameraDetections.map((detection) => (
            <motion.div
              key={detection.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`absolute border-4 ${getDetectionColor(detection.type)}`}
              style={{
                left: `${detection.bbox.x}%`,
                top: `${detection.bbox.y}%`,
                width: `${detection.bbox.width}%`,
                height: `${detection.bbox.height}%`,
              }}
            >
              <div className="absolute -top-10 left-0 bg-black/90 px-3 py-2 text-sm text-white rounded font-bold">
                {detection.type.toUpperCase()} - {(detection.confidence * 100).toFixed(0)}%
              </div>
            </motion.div>
          ))}

          <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/80 to-transparent p-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-white font-bold text-2xl mb-1">{camera.name}</h2>
                <p className="text-gray-300 text-lg">{camera.zone} Zone</p>
              </div>
              <div className="flex items-center gap-3 bg-black/60 px-4 py-2 rounded-lg">
                <span className={`w-3 h-3 rounded-full ${camera.status === 'online' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                <span className="text-white font-semibold">{isLive ? 'LIVE STREAM' : 'RECORDING'}</span>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
            <div className="flex justify-between items-center">
              <div className="text-white">
                <p className="text-lg font-semibold">{new Date().toLocaleDateString()}</p>
                <p className="text-2xl font-bold">{new Date().toLocaleTimeString()}</p>
              </div>
              {cameraDetections.length > 0 && (
                <div className="bg-red-600 px-4 py-2 rounded-lg">
                  <p className="text-white font-bold">{cameraDetections.length} Active Detection(s)</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
