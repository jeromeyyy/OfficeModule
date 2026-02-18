# Office Surveillance Dashboard

Professional, responsive CCTV monitoring system built with Next.js, React, and Tailwind CSS.

## Features

✅ **Live Camera Grid** - Display 1, 4, 9, or auto-responsive camera feeds
✅ **Detection Overlays** - Real-time bounding boxes for intrusion, fire, and unauthorized access
✅ **Fullscreen View** - Click any camera for expanded view with ESC to exit
✅ **Alert Panel** - Real-time alerts sidebar with severity indicators
✅ **Dashboard Controls** - Grid size, detection toggle, sound alerts, dark/light mode
✅ **Responsive Design** - Desktop, tablet, and mobile layouts
✅ **Integration Ready** - Connects to backend at `http://localhost:8000/camera_feed`

## Quick Start

### 1. Install Dependencies
```bash
cd dashboard
npm install
```

### 2. Add Sample Videos (Optional)
Place sample CCTV videos in the `public/` folder:
- `sample-video-1.mp4`
- `sample-video-2.mp4`
- `sample-video-3.mp4`

Or the dashboard will attempt to use the live feed from the backend.

### 3. Start Development Server
```bash
npm run dev
```

### 4. Open Dashboard
Navigate to: `http://localhost:3000`

## Backend Integration

The dashboard automatically connects to:
- **Live Feed**: `http://localhost:8000/camera_feed` (MJPEG stream)
- **WebSocket Alerts**: `ws://localhost:8000/ws/alerts`

Make sure your FastAPI backend is running on port 8000.

## Controls

| Control | Description |
|---------|-------------|
| **Grid Size** | Switch between 1, 2×2, 3×3, or auto grid |
| **Detections** | Toggle detection overlays on/off |
| **Sound** | Enable/disable alert sounds |
| **Theme** | Switch between dark/light mode |
| **Click Camera** | Open fullscreen view |
| **ESC Key** | Exit fullscreen view |

## Detection Types

- 🔥 **Fire Detection** - Red bounding boxes
- ⚠️ **Intrusion** - Orange bounding boxes
- 🚫 **Unauthorized Access** - Yellow bounding boxes

## Alert Severity

- **Critical** - Red (immediate action required)
- **High** - Orange (urgent attention)
- **Medium** - Yellow (monitor closely)

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **React Hooks** - State management

## Project Structure

```
dashboard/
├── app/
│   ├── page.tsx          # Main dashboard page
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── components/
│   ├── CameraFeed.tsx    # Individual camera component
│   ├── AlertPanel.tsx    # Alerts sidebar
│   ├── FullscreenCamera.tsx  # Fullscreen view
│   └── DashboardControls.tsx # Control panel
├── lib/
│   └── mockData.ts       # Mock detection data
└── public/               # Static assets (videos)
```

## Customization

### Add More Cameras
Edit `lib/mockData.ts`:
```typescript
export const cameras = [
  { id: 10, name: 'Camera 10 - New Location', status: 'online', zone: 'Zone' },
  // Add more...
];
```

### Modify Detection Colors
Edit `components/CameraFeed.tsx`:
```typescript
const getDetectionColor = (type: string) => {
  // Customize colors here
};
```

### Change Alert Frequency
Edit `app/page.tsx`:
```typescript
const interval = setInterval(() => {
  // Adjust timing (default: 8000ms)
}, 8000);
```

## Production Build

```bash
npm run build
npm start
```

## License

MIT License
