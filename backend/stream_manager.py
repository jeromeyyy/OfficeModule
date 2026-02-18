import cv2
import threading
import time
import logging
from queue import Queue
from typing import Optional, Dict

logger = logging.getLogger(__name__)

class StreamManager:
    def __init__(self, camera_config: Dict):
        self.camera_id = camera_config["id"]
        self.name = camera_config["name"]
        self.type = camera_config["type"]
        self.source = camera_config["source"]
        self.zone = camera_config["zone"]
        
        self.cap: Optional[cv2.VideoCapture] = None
        self.frame_queue = Queue(maxsize=2)
        self.is_running = False
        self.thread: Optional[threading.Thread] = None
        self.last_frame = None
        self.status = "disconnected"
        self.retry_count = 0
        self.max_retries = 3
        
    def connect(self) -> bool:
        """Connect to camera source"""
        try:
            if self.type == "rtsp":
                self.cap = cv2.VideoCapture(self.source, cv2.CAP_FFMPEG)
                self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
            elif self.type == "usb":
                self.cap = cv2.VideoCapture(self.source)
            elif self.type == "file":
                self.cap = cv2.VideoCapture(self.source)
            else:
                logger.error(f"Unknown camera type: {self.type}")
                return False
            
            if not self.cap.isOpened():
                logger.error(f"Failed to open camera {self.name}")
                self.status = "no_signal"
                return False
            
            self.status = "connected"
            logger.info(f"Camera {self.name} connected successfully")
            return True
            
        except Exception as e:
            logger.error(f"Error connecting to {self.name}: {e}")
            self.status = "error"
            return False
    
    def start(self):
        """Start streaming thread"""
        if self.is_running:
            return
        
        if not self.connect():
            return
        
        self.is_running = True
        self.thread = threading.Thread(target=self._stream_loop, daemon=True)
        self.thread.start()
        logger.info(f"Stream started for {self.name}")
    
    def _stream_loop(self):
        """Main streaming loop"""
        while self.is_running:
            try:
                if not self.cap or not self.cap.isOpened():
                    if self.retry_count < self.max_retries:
                        logger.warning(f"Reconnecting {self.name}...")
                        time.sleep(2)
                        if self.connect():
                            self.retry_count = 0
                        else:
                            self.retry_count += 1
                    else:
                        self.status = "no_signal"
                        time.sleep(5)
                    continue
                
                ret, frame = self.cap.read()
                
                if not ret:
                    if self.type == "file":
                        # Loop video file
                        self.cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                        continue
                    else:
                        logger.warning(f"Failed to read frame from {self.name}")
                        self.status = "no_signal"
                        self.cap.release()
                        self.cap = None
                        continue
                
                self.status = "streaming"
                self.last_frame = frame
                
                # Update queue (non-blocking)
                if not self.frame_queue.full():
                    self.frame_queue.put(frame)
                else:
                    try:
                        self.frame_queue.get_nowait()
                        self.frame_queue.put(frame)
                    except:
                        pass
                
                # Control frame rate
                time.sleep(0.033)  # ~30 FPS
                
            except Exception as e:
                logger.error(f"Error in stream loop for {self.name}: {e}")
                self.status = "error"
                time.sleep(1)
    
    def get_frame(self):
        """Get latest frame"""
        try:
            if not self.frame_queue.empty():
                return self.frame_queue.get_nowait()
            return self.last_frame
        except:
            return self.last_frame
    
    def stop(self):
        """Stop streaming"""
        self.is_running = False
        if self.cap:
            self.cap.release()
        if self.thread:
            self.thread.join(timeout=2)
        logger.info(f"Stream stopped for {self.name}")
    
    def load_video_file(self, file_path: str):
        """Load video file as fallback"""
        self.stop()
        self.type = "file"
        self.source = file_path
        self.start()
        logger.info(f"Loaded video file for {self.name}: {file_path}")
