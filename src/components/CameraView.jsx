import './CameraView.css'

export default function CameraView({
  videoRef,
  canvasRef,
  detections,
  onClose,
  onToggleCabinet,
  cabinetOpen,
  isDetecting,
}) {
  const uniqueLabels = [...new Set(detections.map((d) => d.class))].sort()

  return (
    <div className="camera-view">
      <div className="camera-wrapper">
        <video
          ref={videoRef}
          className="camera-video"
          autoPlay
          playsInline
          muted
          aria-label="Camera feed"
        />
        <canvas ref={canvasRef} className="camera-canvas" aria-hidden />
      </div>

      <div className="camera-controls">
        <button
          type="button"
          className="camera-btn camera-btn-close"
          onClick={onClose}
          aria-label="Close camera"
        >
          ✕
        </button>
        <button
          type="button"
          className={`camera-btn camera-btn-cabinet ${cabinetOpen ? 'active' : ''}`}
          onClick={onToggleCabinet}
          aria-label={cabinetOpen ? 'Close cabinet' : 'Open cabinet'}
          aria-expanded={cabinetOpen}
        >
          <span className="cabinet-icon">📦</span>
          <span className="cabinet-badge">{uniqueLabels.length}</span>
        </button>
      </div>

      {isDetecting && (
        <div className="camera-status" role="status">
          Detecting…
        </div>
      )}
    </div>
  )
}
