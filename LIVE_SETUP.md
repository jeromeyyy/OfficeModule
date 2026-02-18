# Real-Time Office Surveillance System - Setup Guide

## Architecture

```
Backend (Python/FastAPI)
├── Stream Manager: RTSP/USB/Video file handling
├── Detection Pipeline: YOLOv8 real-time AI detection
├── WebSocket Server: Real-time alerts
└── MJPEG Streaming: Low-latency video delivery

Frontend (Next.js/React)
├── Live Camera Grid: Multi-camera display
├── Detection Overlays: Bounding boxes on detections
├── Alert Panel: Real-time notifications
└── Video Upload: Fallback for offline cameras
```

## Setup Instructions

### 1. Backend Setup

```bash
cd OfficeModule

# Install dependencies
pip install -r requirements_live.txt

# Download YOLOv8 model (first run only)
python -c "from ultralytics import YOLO; YOLO('yolov8n.pt')"
```

### 2. Configure Cameras

Edit `config/camera_config.py`:

```python
CAMERA_SOURCES = [
    {
        "id": 1,
        "name": "Main Entrance",
        "type": "rtsp",  # rtsp, usb, or file
        "source": "rtsp://admin:password@192.168.1.100:554/stream1",
        "zone": "entrance",
        "detection_types": ["intrusion", "person", "fire"]
    },
    {
        "id": 2,
        "name": "USB Webcam",
        "type": "usb",
        "source": 0,  # USB camera index (0, 1, 2...)
        "zone": "office",
        "detection_types": ["person", "intrusion"]
    },
    {
        "id": 3,
        "name": "Fallback Video",
        "type": "file",
        "source": "test_videos/sample.mp4",
        "zone": "parking",
        "detection_types": ["intrusion"]
    }
]
```

### 3. Start Backend

```bash
cd backend
python main_live.py
```

Backend runs at: `http://localhost:8000`

### 4. Frontend Setup

```bash
cd dashboard
npm install
npm run dev
```

Dashboard runs at: `http://localhost:3000/live`

## Features

### ✅ Real Live Streams
- **RTSP Cameras**: IP cameras with RTSP protocol
- **USB Webcams**: Local USB cameras (index 0, 1, 2...)
- **Video Files**: Fallback to recorded videos

### ✅ AI Detection Types
- **Person Detection**: Detect people in frame
- **Intrusion**: Unauthorized entry detection
- **Fire & Smoke**: Fire hazard detection
- **Restricted Area Breach**: Zone-based detection
- **Abandoned Objects**: Unattended items

### ✅ Smart Fallback
- Shows "NO SIGNAL" when camera offline
- Upload video file button appears
- Drag & drop video files
- AI detection runs on uploaded videos

### ✅ Real-Time Alerts
- WebSocket-based instant alerts
- Severity levels (Critical/High/Medium)
- Alert cooldown (5 seconds per camera)
- Snapshot saving on detection

## API Endpoints

### GET `/cameras`
Get all camera statuses
```json
{
  "cameras": [
    {
      "id": 1,
      "name": "Main Entrance",
      "zone": "entrance",
      "status": "streaming",
      "type": "rtsp"
    }
  ]
}
```

### GET `/camera/{camera_id}/stream`
MJPEG stream with AI detection overlays
```
http://localhost:8000/camera/1/stream
```

### POST `/camera/{camera_id}/upload`
Upload video file as fallback
```bash
curl -X POST -F "file=@video.mp4" http://localhost:8000/camera/1/upload
```

### WebSocket `/ws/alerts`
Real-time alert stream
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/alerts');
ws.onmessage = (event) => {
  const alert = JSON.parse(event.data);
  console.log(alert);
};
```

## Camera Configuration Examples

### RTSP IP Camera
```python
{
    "id": 1,
    "name": "Front Door",
    "type": "rtsp",
    "source": "rtsp://admin:pass123@192.168.1.100:554/stream1",
    "zone": "entrance",
    "detection_types": ["intrusion", "person"]
}
```

### USB Webcam
```python
{
    "id": 2,
    "name": "Desk Camera",
    "type": "usb",
    "source": 0,  # Try 0, 1, 2 for different USB cameras
    "zone": "office",
    "detection_types": ["person"]
}
```

### Video File
```python
{
    "id": 3,
    "name": "Recorded Feed",
    "type": "file",
    "source": "videos/recording.mp4",
    "zone": "parking",
    "detection_types": ["intrusion", "fire"]
}
```

## Troubleshooting

### Camera Not Connecting
1. Check RTSP URL format: `rtsp://username:password@ip:port/path`
2. Test with VLC: Open Network Stream → Enter RTSP URL
3. Check firewall settings
4. Verify camera credentials

### USB Camera Not Found
```bash
# List available cameras (Linux)
ls /dev/video*

# Test camera (Windows)
python -c "import cv2; print(cv2.VideoCapture(0).isOpened())"
```

### No Detection Appearing
1. Check `DETECTION_CONFIG` confidence threshold
2. Verify YOLOv8 model downloaded
3. Check detection_types in camera config
4. Review backend logs

### WebSocket Not Connecting
1. Ensure backend running on port 8000
2. Check CORS settings
3. Verify WebSocket URL: `ws://localhost:8000/ws/alerts`

## Performance Optimization

### Low Latency Streaming
- MJPEG format for minimal delay
- Frame buffer size = 1
- ~30 FPS target

### Detection Performance
- YOLOv8n (nano) for speed
- Confidence threshold: 0.5
- Process every frame

### Resource Usage
- Each camera: ~100-200 MB RAM
- GPU recommended for >4 cameras
- CPU mode works for 1-4 cameras

## Production Deployment

### Docker Deployment
```dockerfile
FROM python:3.10
WORKDIR /app
COPY requirements_live.txt .
RUN pip install -r requirements_live.txt
COPY . .
CMD ["python", "backend/main_live.py"]
```

### Environment Variables
```bash
export BACKEND_URL=http://your-server:8000
export WS_URL=ws://your-server:8000
```

## Security Best Practices

1. **Change default credentials** in RTSP URLs
2. **Use HTTPS/WSS** in production
3. **Restrict API access** with authentication
4. **Encrypt RTSP streams** when possible
5. **Store snapshots securely**

## Next Steps

1. Configure your cameras in `config/camera_config.py`
2. Start backend: `python backend/main_live.py`
3. Start frontend: `npm run dev` in dashboard folder
4. Open `http://localhost:3000/live`
5. Upload video files for offline cameras

---

**Support**: Check logs in backend console for debugging
**Snapshots**: Saved in `snapshots/` directory
**Uploads**: Saved in `uploaded_videos/` directory
