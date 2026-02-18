export interface Detection {
  id: string;
  type: 'intrusion' | 'fire' | 'unauthorized';
  camera: string;
  bbox: { x: number; y: number; width: number; height: number };
  confidence: number;
  timestamp: Date;
}

export interface Alert {
  id: string;
  type: 'fire' | 'unauthorized' | 'intrusion';
  camera: string;
  message: string;
  timestamp: Date;
  severity: 'critical' | 'high' | 'medium';
}

export const mockDetections: Detection[] = [
  {
    id: 'd1',
    type: 'intrusion',
    camera: 'Camera 1',
    bbox: { x: 20, y: 30, width: 25, height: 35 },
    confidence: 0.92,
    timestamp: new Date(),
  },
  {
    id: 'd2',
    type: 'fire',
    camera: 'Camera 3',
    bbox: { x: 60, y: 40, width: 20, height: 25 },
    confidence: 0.88,
    timestamp: new Date(),
  },
];

export const mockAlerts: Alert[] = [
  {
    id: 'a1',
    type: 'fire',
    camera: 'Camera 3 - Server Room',
    message: 'Fire detected in server room',
    timestamp: new Date(Date.now() - 120000),
    severity: 'critical',
  },
  {
    id: 'a2',
    type: 'unauthorized',
    camera: 'Camera 5 - Main Entrance',
    message: 'Unauthorized access attempt',
    timestamp: new Date(Date.now() - 300000),
    severity: 'high',
  },
  {
    id: 'a3',
    type: 'intrusion',
    camera: 'Camera 2 - Restricted Area',
    message: 'Restricted area entry detected',
    timestamp: new Date(Date.now() - 600000),
    severity: 'high',
  },
];

export const cameras = [
  { id: 1, name: 'Camera 1 - Lobby', status: 'online', zone: 'Entrance' },
  { id: 2, name: 'Camera 2 - Restricted Area', status: 'online', zone: 'Secure' },
  { id: 3, name: 'Camera 3 - Server Room', status: 'online', zone: 'Critical' },
  { id: 4, name: 'Camera 4 - Parking', status: 'online', zone: 'Outdoor' },
  { id: 5, name: 'Camera 5 - Main Entrance', status: 'online', zone: 'Entrance' },
  { id: 6, name: 'Camera 6 - Corridor A', status: 'online', zone: 'Indoor' },
  { id: 7, name: 'Camera 7 - Corridor B', status: 'online', zone: 'Indoor' },
  { id: 8, name: 'Camera 8 - Emergency Exit', status: 'online', zone: 'Exit' },
  { id: 9, name: 'Camera 9 - Conference Room', status: 'online', zone: 'Meeting' },
];
