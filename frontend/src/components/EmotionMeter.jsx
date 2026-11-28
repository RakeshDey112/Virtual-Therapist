import { useMemo } from 'react'

const EMOTION_COLORS = {
  happy: '#22c55e',
  sad: '#3b82f6',
  angry: '#ef4444',
  fear: '#a855f7',
  surprise: '#f59e0b',
  disgust: '#84cc16',
  neutral: '#6b7280'
}

const EMOTION_EMOJIS = {
  happy: '😊',
  sad: '😢',
  angry: '😠',
  fear: '😨',
  surprise: '😲',
  disgust: '🤢',
  neutral: '😐'
}

function EmotionMeter({ emotions, dominantEmotion, showLabels = true, size = 'md' }) {
  const sortedEmotions = useMemo(() => {
    if (!emotions) return []
    return Object.entries(emotions)
      .sort(([, a], [, b]) => b - a)
  }, [emotions])
  
  const sizeClasses = {
    sm: { bar: 'h-2', text: 'text-xs', gap: 'gap-1' },
    md: { bar: 'h-3', text: 'text-sm', gap: 'gap-2' },
    lg: { bar: 'h-4', text: 'text-base', gap: 'gap-3' }
  }
  
  const { bar, text, gap } = sizeClasses[size]
  
  if (!emotions) {
    return (
      <div className="text-center text-gray-400 py-4">
        <p className="text-sm">Waiting for emotion data...</p>
      </div>
    )
  }
  
  return (
    <div className={`space-y-${gap === 'gap-1' ? '1' : gap === 'gap-2' ? '2' : '3'}`}>
      {dominantEmotion && (
        <div className="text-center mb-4 p-3 bg-gray-50 rounded-lg">
          <span className="text-3xl">{EMOTION_EMOJIS[dominantEmotion]}</span>
          <p className={`${text} font-medium text-gray-700 capitalize mt-1`}>
            {dominantEmotion}
          </p>
        </div>
      )}
      
      <div className={`space-y-2`}>
        {sortedEmotions.map(([emotion, value]) => (
          <div key={emotion} className="flex items-center gap-3">
            {showLabels && (
              <div className="w-20 flex items-center gap-1">
                <span className="text-lg">{EMOTION_EMOJIS[emotion]}</span>
                <span className={`${text} text-gray-600 capitalize`}>{emotion}</span>
              </div>
            )}
            <div className="flex-1 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`${bar} rounded-full transition-all duration-500`}
                style={{
                  width: `${Math.max(value * 100, 2)}%`,
                  backgroundColor: EMOTION_COLORS[emotion]
                }}
              />
            </div>
            <span className={`${text} text-gray-500 w-12 text-right`}>
              {(value * 100).toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default EmotionMeter
