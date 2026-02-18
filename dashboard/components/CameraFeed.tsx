'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Detection } from '@/lib/mockData';

interface CameraFeedProps {
  camera: { id: number; name: string; status: string; zone: string };
  detections: Detection[];
  showDetections: boolean;
  onClick: () => void;
}

export default function CameraFeed({ camera, detections, showDetections, onClick }: CameraFeedProps) {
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
        if (response.ok) {
          setIsLive(true);
        }
      } catch (error) {
        setIsLive(false);
      }
    };
    checkLiveStream();
  }, []);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="relative bg-security-darker rounded-lg overflow-hidden cursor-pointer group border border-gray-800 hover:border-blue-500 transition-all"
      onClick={onClick}
    >
      <div className="relative aspect-video">
        {isLive ? (
          <img
            src="http://localhost:8000/camera_feed"
            alt={camera.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          >
            <source src={`/sample-video-${((camera.id - 1) % 3) + 1}.mp4`} type="video/mp4" />
          </video>
        )}

        {showDetections && cameraDetections.map((detection) => (
          <motion.div
            key={detection.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`absolute border-2 ${getDetectionColor(detection.type)}`}
            style={{
              left: `${detection.bbox.x}%`,
              top: `${detection.bbox.y}%`,
              width: `${detection.bbox.width}%`,
              height: `${detection.bbox.height}%`,
            }}
          >
            <div className="absolute -top-6 left-0 bg-black/80 px-2 py-1 text-xs text-white rounded">
              {detection.type.toUpperCase()} {(detection.confidence * 100).toFixed(0)}%
            </div>
          </motion.div>
        ))}

        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent p-3">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-white font-semibold text-sm">{camera.name}</h3>
              <p className="text-gray-400 text-xs">{camera.zone}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${camera.status === 'online' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
              <span className="text-xs text-gray-300">{isLive ? 'LIVE' : 'REC'}</span>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
          <p className="text-gray-300 text-xs">{new Date().toLocaleTimeString()}</p>
        </div>
      </div>
    </motion.div>
  );
}
