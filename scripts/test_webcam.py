"""
Quick Start Script - Test with USB Webcam
Run this to quickly test the system with your webcam
"""

import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.stream_manager import StreamManager
from backend.detection_pipeline import DetectionPipeline
import cv2

def test_webcam():
    """Test USB webcam with detection"""
    print("🎥 Testing USB Webcam...")
    
    # Configure webcam
    camera_config = {
        "id": 1,
        "name": "Test Webcam",
        "type": "usb",
        "source": 0,  # Try 0, 1, 2 if this doesn't work
        "zone": "test",
        "detection_types": ["person", "intrusion"]
    }
    
    # Initialize
    manager = StreamManager(camera_config)
    detector = DetectionPipeline(confidence=0.5)
    
    print("📡 Connecting to webcam...")
    manager.start()
    
    if manager.status != "connected":
        print("❌ Failed to connect to webcam")
        print("💡 Try changing 'source' to 1 or 2 in the script")
        return
    
    print("✅ Webcam connected!")
    print("🔍 Starting detection...")
    print("Press 'q' to quit")
    
    while True:
        frame = manager.get_frame()
        
        if frame is not None:
            # Run detection
            result = detector.detect(frame, camera_config["id"], camera_config["zone"])
            
            if result and result["detections"]:
                print(f"🎯 Detected: {len(result['detections'])} objects")
                for det in result["detections"]:
                    print(f"  - {det['type']}: {det['confidence']:.2f}")
            
            # Display
            display_frame = result["frame"] if result else frame
            cv2.imshow("Live Detection Test", display_frame)
        
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break
    
    manager.stop()
    cv2.destroyAllWindows()
    print("✅ Test complete!")

if __name__ == "__main__":
    test_webcam()
