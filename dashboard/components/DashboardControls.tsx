'use client';

interface DashboardControlsProps {
  gridSize: number;
  setGridSize: (size: number) => void;
  showDetections: boolean;
  setShowDetections: (show: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export default function DashboardControls({
  gridSize,
  setGridSize,
  showDetections,
  setShowDetections,
  soundEnabled,
  setSoundEnabled,
  darkMode,
  setDarkMode,
}: DashboardControlsProps) {
  return (
    <div className="bg-security-darker border-b border-gray-800 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="text-white font-bold text-xl">🛡️ Office Surveillance</h1>
          <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full font-semibold">LIVE</span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 bg-security-dark px-3 py-2 rounded-lg">
            <label className="text-gray-300 text-sm font-medium">Grid:</label>
            <select
              value={gridSize}
              onChange={(e) => setGridSize(Number(e.target.value))}
              className="bg-gray-800 text-white px-3 py-1 rounded border border-gray-700 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value={1}>1 Camera</option>
              <option value={4}>2×2 Grid</option>
              <option value={9}>3×3 Grid</option>
              <option value={0}>Auto</option>
            </select>
          </div>

          <button
            onClick={() => setShowDetections(!showDetections)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              showDetections
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {showDetections ? '👁️ Detections ON' : '👁️ Detections OFF'}
          </button>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              soundEnabled
                ? 'bg-green-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {soundEnabled ? '🔊 Sound ON' : '🔇 Sound OFF'}
          </button>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            {darkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </div>
    </div>
  );
}
