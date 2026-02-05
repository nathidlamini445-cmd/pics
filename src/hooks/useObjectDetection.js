import { useState, useRef, useCallback, useEffect } from 'react'
import * as cocoSsd from '@tensorflow-models/coco-ssd'
import '@tensorflow/tfjs'
import { getDominantColorNames } from '../utils/colorNames'

const CONFIDENCE_THRESHOLD = 0.4
const DETECT_INTERVAL_MS = 800

function sampleColorsFromVideo(video, bbox) {
  const [x, y, w, h] = bbox.map(Math.round)
  const vw = video.videoWidth
  const vh = video.videoHeight
  const x1 = Math.max(0, x)
  const y1 = Math.max(0, y)
  const x2 = Math.min(vw, x + w)
  const y2 = Math.min(vh, y + h)
  const bw = x2 - x1
  const bh = y2 - y1
  if (bw < 2 || bh < 2) return ['gray']
  const canvas = document.createElement('canvas')
  canvas.width = Math.min(64, bw)
  canvas.height = Math.min(64, bh)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(video, x1, y1, bw, bh, 0, 0, canvas.width, canvas.height)
  try {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    return getDominantColorNames(imageData, 4)
  } catch {
    return ['gray']
  }
}

export function useObjectDetection(videoRef, canvasRef) {
  const [detections, setDetections] = useState([])
  const [isDetecting, setIsDetecting] = useState(false)
  const [error, setError] = useState(null)
  const modelRef = useRef(null)
  const rafRef = useRef(null)
  const lastDetectRef = useRef(0)

  const startDetection = useCallback(async () => {
    if (!videoRef?.current || !canvasRef?.current) return
    setError(null)
    setIsDetecting(true)
    try {
      if (!modelRef.current) {
        modelRef.current = await cocoSsd.load({ base: 'lite_mobilenet_v2' })
      }
      const video = videoRef.current
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')

      const drawAndDetect = async () => {
        if (!video.videoWidth || !modelRef.current) {
          rafRef.current = requestAnimationFrame(drawAndDetect)
          return
        }
        const now = Date.now()
        if (now - lastDetectRef.current >= DETECT_INTERVAL_MS) {
          lastDetectRef.current = now
          try {
            const predictions = await modelRef.current.detect(video, 10, CONFIDENCE_THRESHOLD)
            const withColors = predictions.map((p) => {
              const colors = sampleColorsFromVideo(video, p.bbox)
              return {
                class: p.class,
                score: p.score,
                bbox: p.bbox,
                colors,
              }
            })
            setDetections(withColors)

            const cw = canvas.clientWidth
            const ch = canvas.clientHeight
            const vw = video.videoWidth
            const vh = video.videoHeight
            const scale = Math.max(cw / vw, ch / vh)
            const offsetX = (cw - vw * scale) / 2
            const offsetY = (ch - vh * scale) / 2
            canvas.width = cw
            canvas.height = ch
            ctx.clearRect(0, 0, cw, ch)

            withColors.forEach((p) => {
              const [x, y, w, h] = p.bbox
              const sx = offsetX + x * scale
              const sy = offsetY + y * scale
              const sw = w * scale
              const sh = h * scale
              const label = formatLabel(p.class)
              const colorText = p.colors.length ? `Color: ${p.colors.join(', ')}` : ''

              ctx.strokeStyle = 'rgba(255,255,255,0.85)'
              ctx.lineWidth = 2
              ctx.strokeRect(sx, sy, sw, sh)

              const lineHeight = 18
              const padding = 10
              const lines = colorText ? [label, colorText] : [label]
              const boxH = lines.length * lineHeight + padding * 2
              const boxY = sy - boxH - 6
              ctx.font = '500 13px "DM Sans", sans-serif'
              const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width)) + padding * 2
              const boxX = Math.max(4, Math.min(sx, cw - maxW - 4))

              ctx.fillStyle = 'rgba(0,0,0,0.7)'
              ctx.fillRect(boxX, boxY, maxW, boxH)

              ctx.fillStyle = 'rgba(255,255,255,0.95)'
              lines.forEach((line, i) => {
                ctx.fillText(line, boxX + padding, boxY + padding + (i + 1) * lineHeight - 4)
              })
            })
          } catch (e) {
            console.warn('Detection frame error:', e)
          }
        }
        rafRef.current = requestAnimationFrame(drawAndDetect)
      }
      drawAndDetect()
    } catch (e) {
      console.error('Object detection init error:', e)
      setError(e.message || 'Failed to load object detection')
      setIsDetecting(false)
    }
  }, [videoRef, canvasRef])

  const stopDetection = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setIsDetecting(false)
    setDetections([])
    if (canvasRef?.current) {
      const ctx = canvasRef.current.getContext('2d')
      if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
  }, [canvasRef])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return { detections, isDetecting, startDetection, stopDetection, error }
}

function formatLabel(str) {
  return str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}
