import cv2
import numpy as np
from ultralytics import YOLO
import logging
from typing import List, Dict, Tuple
from datetime import datetime
import os

logger = logging.getLogger(__name__)

class DetectionPipeline:
    def __init__(self, model_path="yolov8n.pt", confidence=0.5):
        self.model = YOLO(model_path)
        self.confidence = confidence
        self.detection_classes = {
            0: "person",
            39: "bottle",  # Can be abandoned object
            56: "chair",
            62: "fire",  # Custom trained
            63: "smoke"   # Custom trained
        }
        
        # Zone definitions (percentage of frame)
        self.restricted_zones = {
            "top_left": (0, 0, 30, 30),
            "center": (35, 35, 65, 65)
        }
        
        self.last_detection_time = {}
        self.cooldown = 5  # seconds
        
    def detect(self, frame: np.ndarray, camera_id: int, zone: str) -> Dict:
        """Run detection on frame"""
        if frame is None:
            return None
        
        try:
            results = self.model(frame, conf=self.confidence, verbose=False)[0]
            
            detections = []
            alerts = []
            
            h, w = frame.shape[:2]
            
            for box in results.boxes:
                cls_id = int(box.cls[0])
                conf = float(box.conf[0])
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                
                detection_type = self._classify_detection(cls_id, x1, y1, x2, y2, w, h, zone)
                
                if detection_type:
                    detection = {
                        "type": detection_type,
                        "confidence": conf,
                        "bbox": [x1, y1, x2, y2],
                        "class_id": cls_id,
                        "timestamp": datetime.now().isoformat()
                    }
                    detections.append(detection)
                    
                    # Check if alert needed
                    if self._should_alert(camera_id, detection_type):
                        alerts.append({
                            "camera_id": camera_id,
                            "zone": zone,
                            "type": detection_type,
                            "confidence": conf,
                            "bbox": [x1, y1, x2, y2],
                            "timestamp": datetime.now().isoformat()
                        })
                    
                    # Draw bounding box
                    color = self._get_color(detection_type)
                    cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
                    label = f"{detection_type} {conf:.2f}"
                    cv2.putText(frame, label, (x1, y1-10), 
                              cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
            
            return {
                "frame": frame,
                "detections": detections,
                "alerts": alerts,
                "count": len(detections)
            }
            
        except Exception as e:
            logger.error(f"Detection error: {e}")
            return None
    
    def _classify_detection(self, cls_id: int, x1: int, y1: int, 
                           x2: int, y2: int, w: int, h: int, zone: str) -> str:
        """Classify detection type based on class and location"""
        
        # Fire/Smoke detection
        if cls_id in [62, 63]:
            return "fire" if cls_id == 62 else "smoke"
        
        # Person detection
        if cls_id == 0:
            # Check if in restricted zone
            if zone == "restricted":
                return "intrusion"
            
            # Check if in defined restricted areas
            cx, cy = (x1 + x2) // 2, (y1 + y2) // 2
            cx_pct, cy_pct = (cx / w) * 100, (cy / h) * 100
            
            for zone_name, (zx1, zy1, zx2, zy2) in self.restricted_zones.items():
                if zx1 <= cx_pct <= zx2 and zy1 <= cy_pct <= zy2:
                    return "restricted_area_breach"
            
            return "person"
        
        # Abandoned object detection (stationary objects)
        if cls_id in [39, 56]:
            return "abandoned_object"
        
        return None
    
    def _should_alert(self, camera_id: int, detection_type: str) -> bool:
        """Check if alert should be sent (cooldown logic)"""
        key = f"{camera_id}_{detection_type}"
        now = datetime.now().timestamp()
        
        if key in self.last_detection_time:
            if now - self.last_detection_time[key] < self.cooldown:
                return False
        
        self.last_detection_time[key] = now
        return True
    
    def _get_color(self, detection_type: str) -> Tuple[int, int, int]:
        """Get color for detection type"""
        colors = {
            "fire": (0, 0, 255),
            "smoke": (128, 128, 128),
            "intrusion": (0, 165, 255),
            "person": (0, 255, 0),
            "abandoned_object": (255, 255, 0),
            "restricted_area_breach": (255, 0, 0)
        }
        return colors.get(detection_type, (255, 255, 255))
    
    def save_snapshot(self, frame: np.ndarray, camera_id: int, 
                     detection_type: str, snapshot_dir="snapshots"):
        """Save detection snapshot"""
        try:
            os.makedirs(snapshot_dir, exist_ok=True)
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"{snapshot_dir}/cam{camera_id}_{detection_type}_{timestamp}.jpg"
            cv2.imwrite(filename, frame)
            logger.info(f"Snapshot saved: {filename}")
            return filename
        except Exception as e:
            logger.error(f"Error saving snapshot: {e}")
            return None
