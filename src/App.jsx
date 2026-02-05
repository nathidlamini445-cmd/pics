import { useState, useRef, useCallback } from 'react'
import { useObjectDetection } from './hooks/useObjectDetection'
import CameraView from './components/CameraView'
import Cabinet from './components/Cabinet'
import HomeScreen from './components/HomeScreen'
import './App.css'

export default function App() {
  const [screen, setScreen] = useState('home') // 'home' | 'camera'
  const [cabinetOpen, setCabinetOpen] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  const {
    detections,
    isDetecting,
    startDetection,
    stopDetection,
    error: detectionError,
  } = useObjectDetection(videoRef, canvasRef)

  const openCamera = useCallback(async () => {
    setCameraError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setScreen('camera')
        startDetection()
      }
    } catch (err) {
      console.error('Camera error:', err)
      setCameraError(err.message || 'Could not open camera')
    }
  }, [startDetection])

  const closeCamera = useCallback(() => {
    stopDetection()
    if (videoRef.current?.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks()
      tracks.forEach((t) => t.stop())
      videoRef.current.srcObject = null
    }
    setScreen('home')
    setCabinetOpen(false)
  }, [stopDetection])

  const toggleCabinet = useCallback(() => {
    setCabinetOpen((o) => !o)
  }, [])

  if (screen === 'home') {
    return (
      <HomeScreen
        onOpenCamera={openCamera}
        error={cameraError || detectionError}
      />
    )
  }

  return (
    <div className="app camera-screen">
      <CameraView
        videoRef={videoRef}
        canvasRef={canvasRef}
        detections={detections}
        onClose={closeCamera}
        onToggleCabinet={toggleCabinet}
        cabinetOpen={cabinetOpen}
        isDetecting={isDetecting}
      />
      <Cabinet
        open={cabinetOpen}
        onClose={() => setCabinetOpen(false)}
        detections={detections}
        isDetecting={isDetecting}
      />
    </div>
  )
}
