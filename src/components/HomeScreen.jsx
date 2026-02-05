import './HomeScreen.css'

export default function HomeScreen({ onOpenCamera, error }) {
  return (
    <div className="home-screen">
      <div className="home-content">
        <div className="home-icon" aria-hidden>📷</div>
        <h1 className="home-title">Photography</h1>
        <p className="home-subtitle">Room scanner & object detection</p>
        <p className="home-hint">Open the camera to detect objects in your room — TV, furniture, plants, and more.</p>
        {error && (
          <p className="home-error" role="alert">{error}</p>
        )}
        <button
          type="button"
          className="home-cta"
          onClick={onOpenCamera}
          aria-label="Open camera"
        >
          Open camera
        </button>
      </div>
    </div>
  )
}
