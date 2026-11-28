import { useState, useRef, useCallback, useEffect } from 'react'

export const useWebcam = () => {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState(null)
  
  const startWebcam = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false
      })
      
      streamRef.current = stream
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      
      setIsStreaming(true)
      setError(null)
    } catch (err) {
      setError('Unable to access webcam. Please ensure you have granted camera permissions.')
      console.error('Webcam error:', err)
    }
  }, [])
  
  const stopWebcam = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsStreaming(false)
  }, [])
  
  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return null
    
    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    
    return canvas.toDataURL('image/jpeg', 0.8)
  }, [])
  
  const captureFrames = useCallback(async (duration = 3000, interval = 500) => {
    const frames = []
    const captures = Math.floor(duration / interval)
    
    for (let i = 0; i < captures; i++) {
      const frame = captureFrame()
      if (frame) {
        frames.push({
          frame_id: i,
          image_data: frame,
          timestamp: Date.now()
        })
      }
      await new Promise(resolve => setTimeout(resolve, interval))
    }
    
    return frames
  }, [captureFrame])
  
  useEffect(() => {
    return () => {
      stopWebcam()
    }
  }, [stopWebcam])
  
  return {
    videoRef,
    canvasRef,
    isStreaming,
    error,
    startWebcam,
    stopWebcam,
    captureFrame,
    captureFrames
  }
}

export default useWebcam
