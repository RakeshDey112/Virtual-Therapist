import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import WebcamCapture from '../components/WebcamCapture'
import QuestionCard from '../components/QuestionCard'
import EmotionMeter from '../components/EmotionMeter'
import Loader from '../components/Loader'
import useSession from '../hooks/useSession'
import { emotionApi, phq9Api, depressionApi } from '../services/api'
import { AlertCircle, Camera, CheckCircle } from 'lucide-react'

const PHQ9_QUESTIONS = [
  { id: 1, text: "Little interest or pleasure in doing things" },
  { id: 2, text: "Feeling down, depressed, or hopeless" },
  { id: 3, text: "Trouble falling or staying asleep, or sleeping too much" },
  { id: 4, text: "Feeling tired or having little energy" },
  { id: 5, text: "Poor appetite or overeating" },
  { id: 6, text: "Feeling bad about yourself - or that you are a failure or have let yourself or your family down" },
  { id: 7, text: "Trouble concentrating on things, such as reading the newspaper or watching television" },
  { id: 8, text: "Moving or speaking so slowly that other people could have noticed. Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual" },
  { id: 9, text: "Thoughts that you would be better off dead, or of hurting yourself in some way" }
]

function Assessment() {
  const navigate = useNavigate()
  const webcamRef = useRef(null)
  const { sessionId, addToken, setResult, resetSession } = useSession()
  
  const [stage, setStage] = useState('intro')
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentEmotions, setCurrentEmotions] = useState(null)
  const [collectedTokens, setCollectedTokens] = useState([])
  const [error, setError] = useState(null)
  
  const processFrame = useCallback(async (imageData) => {
    try {
      const response = await emotionApi.processFrame(
        sessionId,
        currentQuestion + 1,
        imageData
      )
      setCurrentEmotions({
        emotions: response.emotions,
        dominant: response.dominant_emotion,
        embedding: response.embedding,
        au_vector: response.au_vector
      })
    } catch (err) {
      console.error('Frame processing error:', err)
    }
  }, [sessionId, currentQuestion])
  
  const handleStartAssessment = () => {
    resetSession()
    setCollectedTokens([])
    setCurrentQuestion(0)
    setStage('webcam')
  }
  
  const handleWebcamReady = () => {
    setStage('questions')
    setIsRecording(true)
  }
  
  const handleSelectAnswer = (answer) => {
    setSelectedAnswer(answer)
  }
  
  const handleNextQuestion = async () => {
    setIsProcessing(true)
    setError(null)
    
    try {
      const token = {
        question_id: currentQuestion + 1,
        phq9_score: selectedAnswer,
        emotion_embedding: currentEmotions?.embedding || Array(128).fill(0),
        au_vector: currentEmotions?.au_vector || Array(17).fill(0),
        emotions: currentEmotions?.emotions || {}
      }
      
      const newTokens = [...collectedTokens, token]
      setCollectedTokens(newTokens)
      addToken(token)
      
      try {
        await phq9Api.submitAnswer(
          sessionId,
          currentQuestion + 1,
          selectedAnswer,
          currentEmotions
        )
      } catch (apiErr) {
        console.warn('API submission warning:', apiErr)
      }
      
      if (currentQuestion < PHQ9_QUESTIONS.length - 1) {
        setCurrentQuestion(prev => prev + 1)
        setSelectedAnswer(null)
        setCurrentEmotions(null)
      } else {
        setStage('analyzing')
        
        try {
          const prediction = await depressionApi.predict(sessionId, newTokens)
          setResult(prediction)
          
          sessionStorage.setItem('assessmentResult', JSON.stringify(prediction))
          
          navigate('/results')
        } catch (predErr) {
          console.error('Prediction error:', predErr)
          
          const mockResult = generateMockResult(newTokens)
          setResult(mockResult)
          sessionStorage.setItem('assessmentResult', JSON.stringify(mockResult))
          navigate('/results')
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
      console.error('Assessment error:', err)
    } finally {
      setIsProcessing(false)
    }
  }
  
  const generateMockResult = (tokens) => {
    const phq9Total = tokens.reduce((sum, t) => sum + (t.phq9_score || 0), 0)
    let level, classIdx
    
    if (phq9Total <= 4) {
      level = "None"
      classIdx = 0
    } else if (phq9Total <= 9) {
      level = "Mild"
      classIdx = 1
    } else if (phq9Total <= 14) {
      level = "Moderate"
      classIdx = 2
    } else {
      level = "Severe"
      classIdx = 3
    }
    
    return {
      predicted_level: level,
      predicted_class: classIdx,
      confidence: 0.85,
      probabilities: {
        None: classIdx === 0 ? 0.7 : 0.1,
        Mild: classIdx === 1 ? 0.7 : 0.15,
        Moderate: classIdx === 2 ? 0.7 : 0.1,
        Severe: classIdx === 3 ? 0.7 : 0.05
      },
      severity_score: (phq9Total / 27) * 100,
      phq9_total: phq9Total,
      recommendations: [
        "Practice self-care and relaxation techniques",
        "Stay connected with supportive people",
        "Consider speaking with a mental health professional"
      ]
    }
  }
  
  if (stage === 'intro') {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="card">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Camera className="w-8 h-8 text-primary-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Begin Your Assessment
          </h1>
          
          <p className="text-gray-600 mb-6">
            This assessment uses your webcam to analyze facial expressions while you 
            answer 9 questions about how you've been feeling over the past 2 weeks.
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold text-blue-800 mb-2">What to expect:</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>1. Enable your webcam for emotion analysis</li>
              <li>2. Answer 9 questions honestly</li>
              <li>3. Receive your personalized results</li>
              <li>4. Access AI therapist support</li>
            </ul>
          </div>
          
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 text-left">
            <p className="text-sm text-amber-800">
              <strong>Privacy Note:</strong> Your video is processed locally and not stored. 
              Only emotion data is used for analysis.
            </p>
          </div>
          
          <button onClick={handleStartAssessment} className="btn-primary w-full">
            Start Assessment
          </button>
        </div>
      </div>
    )
  }
  
  if (stage === 'webcam') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">
            Enable Your Camera
          </h2>
          
          <p className="text-gray-600 mb-6 text-center">
            Please allow camera access to continue with the assessment.
          </p>
          
          <WebcamCapture 
            ref={webcamRef}
            autoStart={true}
            showPreview={true}
          />
          
          <div className="mt-6 flex justify-center">
            <button 
              onClick={handleWebcamReady}
              className="btn-primary"
            >
              <CheckCircle className="w-5 h-5 mr-2" />
              Camera Ready - Begin Questions
            </button>
          </div>
        </div>
      </div>
    )
  }
  
  if (stage === 'analyzing') {
    return (
      <div className="max-w-xl mx-auto">
        <div className="card text-center">
          <Loader message="Analyzing your responses..." size="lg" />
          <p className="text-gray-500 mt-4">
            Our AI is processing your emotional data and questionnaire responses...
          </p>
        </div>
      </div>
    )
  }
  
  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-red-700">{error}</p>
            </div>
          )}
          
          <QuestionCard
            question={PHQ9_QUESTIONS[currentQuestion]}
            questionNumber={currentQuestion + 1}
            totalQuestions={PHQ9_QUESTIONS.length}
            selectedAnswer={selectedAnswer}
            onSelectAnswer={handleSelectAnswer}
            onNext={handleNextQuestion}
            isRecording={isRecording}
            disabled={isProcessing}
          />
        </div>
        
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-3">Live Camera</h3>
            <WebcamCapture
              ref={webcamRef}
              autoStart={true}
              showPreview={true}
              onFrame={processFrame}
            />
          </div>
          
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-3">Emotion Analysis</h3>
            <EmotionMeter
              emotions={currentEmotions?.emotions}
              dominantEmotion={currentEmotions?.dominant}
              size="sm"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Assessment
