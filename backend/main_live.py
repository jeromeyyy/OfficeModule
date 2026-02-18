from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
import cv2
import asyncio
import logging
import json
from typing import Dict, List
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config.camera_config import CAMERA_SOURCES, DETECTION_CONFIG
from backend.stream_manager import StreamManager
from backend.detection_pipeline import DetectionPipeline

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Office Surveillance API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state
stream_managers: Dict[int, StreamManager] = {}
detection_pipeline = DetectionPipeline(
    model_path=DETECTION_CONFIG["model"],
    confidence=DETECTION_CONFIG["confidence"]
)
alert_clients: List[WebSocket] = []
alert_queue = asyncio.Queue()

@app.on_event("startup")
async def startup():
    """Initialize all camera streams"""
    logger.info("Starting camera streams...")
    for camera_config in CAMERA_SOURCES:
        manager = StreamManager(camera_config)
        manager.start()
        stream_managers[camera_config["id"]] = manager
    logger.info(f"Started {len(stream_managers)} camera streams")

@app.on_event("shutdown")
async def shutdown():
    """Stop all streams"""
    for manager in stream_managers.values():
        manager.stop()

@app.get("/")
def root():
    return {"status": "running", "cameras": len(stream_managers)}

@app.get("/cameras")
def get_cameras():
    """Get all camera statuses"""
    cameras = []
    for cam_id, manager in stream_managers.items():
        cameras.append({
            "id": cam_id,
            "name": manager.name,
            "zone": manager.zone,
            "status": manager.status,
            "type": manager.type
        })
    return {"cameras": cameras}

@app.get("/camera/{camera_id}/stream")
def camera_stream(camera_id: int):
    """Stream individual camera feed with detections"""
    if camera_id not in stream_managers:
        return JSONResponse({"error": "Camera not found"}, status_code=404)
    
    def generate():
        manager = stream_managers[camera_id]
        while True:
            frame = manager.get_frame()
            
            if frame is None:
                # Send "No Signal" frame
                no_signal = create_no_signal_frame()
                _, buffer = cv2.imencode('.jpg', no_signal)
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
                continue
            
            # Run detection
            result = detection_pipeline.detect(frame, camera_id, manager.zone)
            
            if result and result["alerts"]:
                # Send alerts via WebSocket
                for alert in result["alerts"]:
                    asyncio.create_task(broadcast_alert(alert))
                    # Save snapshot
                    detection_pipeline.save_snapshot(
                        result["frame"], camera_id, alert["type"]
                    )
            
            # Encode frame
            if result and result["frame"] is not None:
                _, buffer = cv2.imencode('.jpg', result["frame"], 
                                        [cv2.IMWRITE_JPEG_QUALITY, 85])
            else:
                _, buffer = cv2.imencode('.jpg', frame,
                                        [cv2.IMWRITE_JPEG_QUALITY, 85])
            
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
    
    return StreamingResponse(
        generate(),
        media_type="multipart/x-mixed-replace; boundary=frame"
    )

@app.post("/camera/{camera_id}/upload")
async def upload_video(camera_id: int, file: UploadFile = File(...)):
    """Upload video file as fallback for camera"""
    if camera_id not in stream_managers:
        return {"error": "Camera not found"}
    
    try:
        # Save uploaded file
        upload_dir = "uploaded_videos"
        os.makedirs(upload_dir, exist_ok=True)
        file_path = f"{upload_dir}/camera_{camera_id}_{file.filename}"
        
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
        
        # Load video in stream manager
        manager = stream_managers[camera_id]
        manager.load_video_file(file_path)
        
        return {
            "success": True,
            "message": f"Video loaded for camera {camera_id}",
            "file": file_path
        }
    except Exception as e:
        logger.error(f"Error uploading video: {e}")
        return {"error": str(e)}

@app.websocket("/ws/alerts")
async def websocket_alerts(websocket: WebSocket):
    """WebSocket for real-time alerts"""
    await websocket.accept()
    alert_clients.append(websocket)
    logger.info(f"Alert client connected. Total: {len(alert_clients)}")
    
    try:
        while True:
            # Keep connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        alert_clients.remove(websocket)
        logger.info(f"Alert client disconnected. Total: {len(alert_clients)}")

async def broadcast_alert(alert: dict):
    """Broadcast alert to all connected WebSocket clients"""
    if not alert_clients:
        return
    
    message = json.dumps(alert)
    disconnected = []
    
    for client in alert_clients:
        try:
            await client.send_text(message)
        except:
            disconnected.append(client)
    
    # Remove disconnected clients
    for client in disconnected:
        if client in alert_clients:
            alert_clients.remove(client)

def create_no_signal_frame():
    """Create 'No Signal' placeholder frame"""
    frame = np.zeros((480, 640, 3), dtype=np.uint8)
    cv2.putText(frame, "NO SIGNAL", (200, 240),
                cv2.FONT_HERSHEY_SIMPLEX, 1.5, (255, 255, 255), 3)
    return frame

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
