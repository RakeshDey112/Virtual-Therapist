import { useEffect, forwardRef, useImperativeHandle } from 'react'
import { Camera, CameraOff, AlertCircle } from 'lucide-react'
import useWebcam from '../hooks/useWebcam'

const WebcamCapture = forwardRef(({ onFrame, showPreview = true, autoStart = false }, ref) => {
  const {
    videoRef,
    canvasRef,
    isStreaming,
    error,
    startWebcam,
    stopWebcam,
    captureFrame,
    captureFrames
  } = useWebcam()
  
  useImperativeHandle(ref, () => ({
    captureFrame,
    captureFrames,
    startWebcam,
    stopWebcam,
    isStreaming
  }))
  
  useEffect(() => {
    if (autoStart) {
      startWebcam()
    }
  }, [autoStart, startWebcam])
  
  useEffect(() => {
    if (!isStreaming || !onFrame) return
    
    const interval = setInterval(() => {
      const frame = captureFrame()
      if (frame) {
        onFrame(frame)
      }
    }, 1000)
    
    return () => clearInterval(interval)
  }, [isStreaming, captureFrame, onFrame])
  
  if (error) {
    return (
      <div className="webcam-container bg-gray-900 aspect-video flex items-center justify-center">
        <div className="text-center text-white p-6">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-400" />
          <p className="text-sm">{error}</p>
          <button
            onClick={startWebcam}
            className="mt-4 btn-primary text-sm"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }
  
  return (
    <div className="webcam-container bg-gray-900 aspect-video relative">
      {showPreview && (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover ${isStreaming ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      
      <canvas ref={canvasRef} className="hidden" />
      
      {!isStreaming && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
          <button
            onClick={startWebcam}
            className="flex flex-col items-center gap-3 text-white hover:text-primary-400 transition-colors"
          >
            <Camera className="w-16 h-16" />
            <span className="font-medium">Click to Enable Camera</span>
          </button>
        </div>
      )}
      
      {isStreaming && (
        <div className="absolute top-4 left-4 flex items-center gap-2 bg-green-500/80 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
          Recording
        </div>
      )}
    </div>
  )
})

WebcamCapture.displayName = 'WebcamCapture'

export default WebcamCapture
