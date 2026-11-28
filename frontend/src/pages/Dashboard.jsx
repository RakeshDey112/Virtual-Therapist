import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import useSession from '../hooks/useSession'
import { Activity, Brain, Calendar, TrendingUp, MessageCircle, ClipboardCheck, Star } from 'lucide-react'
import { feedbackApi } from '../services/api'

function Dashboard() {
  const { sessionId, sessionData } = useSession()
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)
  const [rating, setRating] = useState(0)
  const [feedbackText, setFeedbackText] = useState('')
  
  const result = sessionData?.result || JSON.parse(sessionStorage.getItem('assessmentResult') || 'null')
  
  const questionScores = sessionData?.tokens?.map((token, idx) => ({
    question: `Q${idx + 1}`,
    score: token.phq9_score || 0
  })) || []
  
  const emotionTrend = sessionData?.tokens?.map((token, idx) => {
    const emotions = token.emotions || {}
    return {
      question: `Q${idx + 1}`,
      positive: ((emotions.happy || 0) + (emotions.surprise || 0)) * 100,
      negative: ((emotions.sad || 0) + (emotions.angry || 0) + (emotions.fear || 0)) * 100,
      neutral: (emotions.neutral || 0) * 100
    }
  }) || []
  
  const handleFeedbackSubmit = async () => {
    if (rating === 0) return
    
    try {
      await feedbackApi.submit(sessionId, rating, feedbackText, true)
      setFeedbackSubmitted(true)
    } catch (err) {
      console.error('Feedback error:', err)
      setFeedbackSubmitted(true)
    }
  }
  
  if (!result) {
    return (
      <div className="max-w-xl mx-auto text-center py-12">
        <div className="card">
          <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">No Assessment Data</h2>
          <p className="text-gray-600 mb-6">
            Complete an assessment to view your dashboard with insights and trends.
          </p>
          <Link to="/assessment" className="btn-primary">
            Start Assessment
          </Link>
        </div>
      </div>
    )
  }
  
  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Dashboard</h1>
          <p className="text-gray-600">Overview of your mental health assessment</p>
        </div>
        <div className="flex gap-3">
          <Link to="/therapist" className="btn-secondary flex items-center gap-2">
            <MessageCircle className="w-4 h-4" />
            Talk to Therapist
          </Link>
          <Link to="/assessment" className="btn-primary flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4" />
            New Assessment
          </Link>
        </div>
      </div>
      
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <div className="card bg-gradient-to-br from-primary-500 to-primary-600 text-white">
          <Brain className="w-8 h-8 mb-3 opacity-80" />
          <p className="text-2xl font-bold">{result.predicted_level}</p>
          <p className="text-sm opacity-80">Depression Level</p>
        </div>
        
        <div className="card">
          <Activity className="w-8 h-8 mb-3 text-orange-500" />
          <p className="text-2xl font-bold text-gray-900">{result.phq9_total}/27</p>
          <p className="text-sm text-gray-600">PHQ-9 Score</p>
        </div>
        
        <div className="card">
          <TrendingUp className="w-8 h-8 mb-3 text-green-500" />
          <p className="text-2xl font-bold text-gray-900">{result.severity_score.toFixed(0)}%</p>
          <p className="text-sm text-gray-600">Severity Score</p>
        </div>
        
        <div className="card">
          <Calendar className="w-8 h-8 mb-3 text-purple-500" />
          <p className="text-2xl font-bold text-gray-900">
            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
          <p className="text-sm text-gray-600">Assessment Date</p>
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">Question-by-Question Scores</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={questionScores}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="question" />
                <YAxis domain={[0, 3]} ticks={[0, 1, 2, 3]} />
                <Tooltip />
                <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">Emotion Trends During Assessment</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={emotionTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="question" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="positive" stroke="#22c55e" strokeWidth={2} name="Positive" />
                <Line type="monotone" dataKey="negative" stroke="#ef4444" strokeWidth={2} name="Negative" />
                <Line type="monotone" dataKey="neutral" stroke="#6b7280" strokeWidth={2} name="Neutral" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">Your Recommendations</h3>
          <ul className="space-y-3">
            {(result.recommendations || []).map((rec, idx) => (
              <li key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary-600">{idx + 1}</span>
                </div>
                <span className="text-gray-700 text-sm">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">Rate Your Experience</h3>
          
          {feedbackSubmitted ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-lg font-medium text-gray-900">Thank you for your feedback!</p>
              <p className="text-gray-600 mt-1">Your input helps us improve.</p>
            </div>
          ) : (
            <>
              <p className="text-gray-600 mb-4">How helpful was this assessment?</p>
              
              <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`p-2 rounded-lg transition-colors ${
                      rating >= star ? 'text-yellow-500' : 'text-gray-300'
                    }`}
                  >
                    <Star className="w-8 h-8 fill-current" />
                  </button>
                ))}
              </div>
              
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Any additional feedback? (optional)"
                className="input-field mb-4 h-24 resize-none"
              />
              
              <button
                onClick={handleFeedbackSubmit}
                disabled={rating === 0}
                className="btn-primary w-full disabled:opacity-50"
              >
                Submit Feedback
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
