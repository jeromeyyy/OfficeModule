'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface Camera {
  id: number;
  name: string;
  zone: string;
  status: 'streaming' | 'no_signal' | 'error' | 'disconnected';
  type: string;
}

interface LiveCameraFeedProps {
  camera: Camera;
  onAlert?: (alert: any) => void;
  onClick?: () => void;
}

export default function LiveCameraFeed({ camera, onAlert, onClick }: LiveCameraFeedProps) {
  const [status, setStatus] = useState(camera.status);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamUrl = `http://localhost:8000/camera/${camera.id}/stream`;

  useEffect(() => {
    // Check camera status periodically
    const checkStatus = async () => {
      try {
        const response = await fetch('http://localhost:8000/cameras');
        const data = await response.json();
        const cameraData = data.cameras.find((c: any) => c.id === camera.id);
        if (cameraData) {
          setStatus(cameraData.status);
        }
      } catch (error) {
        setStatus('error');
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 5000);
    return () => clearInterval(interval);
  }, [camera.id]);

  const handleVideoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`http://localhost:8000/camera/${camera.id}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setStatus('streaming');
        setTimeout(() => window.location.reload(), 1000);
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'streaming': return 'bg-green-500';
      case 'no_signal': return 'bg-red-500';
      case 'error': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'streaming': return 'LIVE';
      case 'no_signal': return 'NO SIGNAL';
      case 'error': return 'ERROR';
      default: return 'OFFLINE';
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="relative bg-security-darker rounded-lg overflow-hidden cursor-pointer group border border-gray-800 hover:border-blue-500 transition-all"
      onClick={onClick}
    >
      <div className="relative aspect-video bg-black">
        {status === 'streaming' ? (
          <img
            src={streamUrl}
            alt={camera.name}
            className="w-full h-full object-cover"
            onError={() => setStatus('no_signal')}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900">
            <div className="text-red-500 text-4xl mb-4">⚠️</div>
            <div className="text-white text-xl font-bold mb-4">{getStatusText()}</div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              disabled={uploading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : '📁 Load Video File'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleVideoUpload}
              className="hidden"
            />
          </div>
        )}

        {/* Camera Info Overlay */}
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent p-3">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-white font-semibold text-sm">{camera.name}</h3>
              <p className="text-gray-400 text-xs">{camera.zone}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${getStatusColor()} ${status === 'streaming' ? 'animate-pulse' : ''}`} />
              <span className="text-xs text-gray-300 font-semibold">{getStatusText()}</span>
            </div>
          </div>
        </div>

        {/* Timestamp */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
          <p className="text-gray-300 text-xs">{new Date().toLocaleTimeString()}</p>
        </div>

        {/* Detection Alert Indicator */}
        {status === 'streaming' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute top-3 right-3 bg-red-600 text-white px-2 py-1 rounded text-xs font-bold"
          >
            🔍 DETECTING
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
