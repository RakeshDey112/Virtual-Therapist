import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ScoreGraph from '../components/ScoreGraph'
import { MessageCircle, Download, RefreshCw, AlertTriangle, CheckCircle, Info } from 'lucide-react'

const SEVERITY_INFO = {
  None: {
    color: 'green',
    description: 'Your responses suggest minimal or no symptoms of depression.',
    advice: 'Continue maintaining your positive mental health habits and self-care routines.'
  },
  Mild: {
    color: 'yellow',
    description: 'Your responses suggest mild symptoms that may benefit from monitoring.',
    advice: 'Consider incorporating relaxation techniques and staying connected with supportive people.'
  },
  Moderate: {
    color: 'orange',
    description: 'Your responses suggest moderate symptoms that may benefit from professional support.',
    advice: 'We recommend speaking with a mental health professional for personalized guidance.'
  },
  Severe: {
    color: 'red',
    description: 'Your responses suggest significant symptoms that warrant professional attention.',
    advice: 'Please consider reaching out to a mental health professional or crisis support service soon.'
  }
}

function Results() {
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  
  useEffect(() => {
    const storedResult = sessionStorage.getItem('assessmentResult')
    if (storedResult) {
      setResult(JSON.parse(storedResult))
    }
  }, [])
  
  if (!result) {
    return (
      <div className="max-w-xl mx-auto text-center py-12">
        <div className="card">
          <Info className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">No Results Available</h2>
          <p className="text-gray-600 mb-6">
            Please complete an assessment first to view your results.
          </p>
          <Link to="/assessment" className="btn-primary">
            Start Assessment
          </Link>
        </div>
      </div>
    )
  }
  
  const { predicted_level, phq9_total, severity_score, recommendations } = result
  const severityInfo = SEVERITY_INFO[predicted_level]
  
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Assessment Results</h1>
        <p className="text-gray-600">Based on your PHQ-9 responses and emotional analysis</p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-2">
          <div className="card">
            <div className={`mb-6 p-4 rounded-xl severity-${predicted_level.toLowerCase()} border`}>
              <div className="flex items-center gap-3 mb-2">
                {predicted_level === 'Severe' ? (
                  <AlertTriangle className="w-6 h-6" />
                ) : (
                  <CheckCircle className="w-6 h-6" />
                )}
                <h2 className="text-xl font-bold">
                  Depression Level: {predicted_level}
                </h2>
              </div>
              <p className="text-sm opacity-90">{severityInfo.description}</p>
            </div>
            
            <ScoreGraph result={result} type="bar" />
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-3">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">PHQ-9 Score</span>
                <span className="font-bold text-lg">{phq9_total}/27</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Severity</span>
                <span className="font-bold text-lg">{severity_score.toFixed(0)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Classification</span>
                <span className={`font-bold px-2 py-1 rounded severity-${predicted_level.toLowerCase()}`}>
                  {predicted_level}
                </span>
              </div>
            </div>
          </div>
          
          <div className="card bg-primary-50 border border-primary-200">
            <h3 className="font-semibold text-primary-800 mb-2">Next Steps</h3>
            <p className="text-sm text-primary-700 mb-4">{severityInfo.advice}</p>
            <Link 
              to="/therapist" 
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              Talk to AI Therapist
            </Link>
          </div>
        </div>
      </div>
      
      {recommendations && recommendations.length > 0 && (
        <div className="card mb-8">
          <h3 className="font-semibold text-gray-800 mb-4">Personalized Recommendations</h3>
          <ul className="space-y-3">
            {recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-primary-600">{index + 1}</span>
                </div>
                <span className="text-gray-700">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {predicted_level === 'Severe' && (
        <div className="card bg-red-50 border border-red-200 mb-8">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-8 h-8 text-red-500 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-red-800 mb-2">Important Resources</h3>
              <p className="text-red-700 mb-3">
                If you're having thoughts of self-harm or suicide, please reach out for help:
              </p>
              <ul className="text-sm text-red-700 space-y-1">
                <li>National Suicide Prevention Lifeline: <strong>988</strong></li>
                <li>Crisis Text Line: Text <strong>HOME</strong> to <strong>741741</strong></li>
                <li>Emergency Services: <strong>911</strong></li>
              </ul>
            </div>
          </div>
        </div>
      )}
      
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/therapist" className="btn-primary flex items-center justify-center gap-2">
          <MessageCircle className="w-5 h-5" />
          Start Therapy Session
        </Link>
        <Link to="/assessment" className="btn-secondary flex items-center justify-center gap-2">
          <RefreshCw className="w-5 h-5" />
          Retake Assessment
        </Link>
      </div>
      
      <p className="text-center text-sm text-gray-500 mt-8">
        This assessment is for informational purposes only and is not a clinical diagnosis.
        Please consult a healthcare professional for medical advice.
      </p>
    </div>
  )
}

export default Results
