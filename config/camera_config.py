# Camera Configuration
# Add your real camera sources here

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
        "name": "Server Room",
        "type": "rtsp",
        "source": "rtsp://admin:password@192.168.1.101:554/stream1",
        "zone": "restricted",
        "detection_types": ["intrusion", "fire", "abandoned_object"]
    },
    {
        "id": 3,
        "name": "USB Webcam",
        "type": "usb",
        "source": 0,  # USB camera index
        "zone": "office",
        "detection_types": ["person", "intrusion"]
    },
    {
        "id": 4,
        "name": "Parking Lot",
        "type": "file",  # Fallback to video file
        "source": "test_videos/parking.mp4",
        "zone": "outdoor",
        "detection_types": ["intrusion", "person"]
    }
]

# Detection Configuration
DETECTION_CONFIG = {
    "model": "yolov8n.pt",  # YOLOv8 nano for speed
    "confidence": 0.5,
    "iou_threshold": 0.45,
    "classes": {
        "person": 0,
        "fire": 1,
        "smoke": 2
    }
}

# Alert Configuration
ALERT_CONFIG = {
    "cooldown": 5,  # seconds between alerts for same camera
    "snapshot_dir": "snapshots",
    "enable_websocket": True
}
