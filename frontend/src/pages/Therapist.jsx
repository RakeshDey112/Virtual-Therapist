import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import TherapistChat from '../components/TherapistChat'
import useSession from '../hooks/useSession'
import { therapistApi } from '../services/api'
import { Bot, Music, Leaf, ArrowLeft, AlertCircle } from 'lucide-react'

function Therapist() {
  const { sessionId, sessionData } = useSession()
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [isCrisis, setIsCrisis] = useState(false)
  const [suggestedActions, setSuggestedActions] = useState([])
  const [activeTab, setActiveTab] = useState('chat')
  const [music, setMusic] = useState([])
  const [meditations, setMeditations] = useState([])
  const [error, setError] = useState(null)
  
  const result = sessionData?.result || JSON.parse(sessionStorage.getItem('assessmentResult') || 'null')
  
  useEffect(() => {
    const loadInitialData = async () => {
      if (messages.length === 0) {
        const depressionLevel = result?.predicted_level || 'Mild'
        const severityScore = result?.severity_score || 0
        
        try {
          const greetingResponse = await therapistApi.getGreeting(
            sessionId,
            depressionLevel,
            severityScore
          )
          setMessages([{ role: 'assistant', content: greetingResponse.greeting }])
          setSuggestedActions(result?.recommendations || [])
        } catch (err) {
          console.error('Failed to get greeting:', err)
          const defaultGreeting = getDefaultGreeting(depressionLevel)
          setMessages([{ role: 'assistant', content: defaultGreeting }])
        }
      }
      
      try {
        const [musicData, meditationData] = await Promise.all([
          therapistApi.getMusicRecommendations(),
          therapistApi.getMeditationScripts()
        ])
        setMusic(musicData.recommendations || [])
        setMeditations(meditationData.scripts || [])
      } catch (err) {
        console.error('Failed to load recommendations:', err)
      }
    }
    
    loadInitialData()
  }, [])
  
  const getDefaultGreeting = (level) => {
    const greetings = {
      None: "Hello! I'm here to chat with you. Your assessment shows you're doing well emotionally. Is there anything you'd like to discuss or explore?",
      Mild: "Hi there. I noticed from your assessment that you might be experiencing some mild symptoms. I'm here to listen and support you. What's on your mind?",
      Moderate: "Hello. I can see from your assessment that you may be going through a challenging time. I'm here to provide support and help you work through what you're feeling. Would you like to share what's been bothering you?",
      Severe: "Hello, I'm really glad you're here. I can see from your assessment that you might be struggling right now. Please know that you're not alone, and I'm here to support you. Your wellbeing matters. Can you tell me a bit about how you're feeling?"
    }
    return greetings[level] || greetings.Mild
  }
  
  const handleSendMessage = async (message) => {
    setMessages(prev => [...prev, { role: 'user', content: message }])
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await therapistApi.chat(
        sessionId,
        message,
        result?.predicted_level,
        {
          severity_score: result?.severity_score,
          phq9_total: result?.phq9_total
        }
      )
      
      setMessages(prev => [...prev, { role: 'assistant', content: response.response }])
      setIsCrisis(response.is_crisis)
      setSuggestedActions(response.suggested_actions || [])
    } catch (err) {
      console.error('Chat error:', err)
      setError('Unable to get response. Please try again.')
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: "I apologize, but I'm having trouble responding right now. Please try again in a moment. If you're in crisis, please contact a crisis helpline at 988." 
      }])
    } finally {
      setIsLoading(false)
    }
  }
  
  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">AI Virtual Therapist</h1>
            <p className="text-sm text-gray-500">Supportive conversation & coping strategies</p>
          </div>
        </div>
        <Link to="/results" className="btn-secondary text-sm flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Results
        </Link>
      </div>
      
      <div className="flex gap-2 mb-6">
        {[
          { id: 'chat', label: 'Chat', icon: Bot },
          { id: 'music', label: 'Music', icon: Music },
          { id: 'meditation', label: 'Meditation', icon: Leaf }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === id
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>
      
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700">{error}</p>
        </div>
      )}
      
      {activeTab === 'chat' && (
        <div className="card h-[600px]">
          <TherapistChat
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            suggestedActions={suggestedActions}
            isCrisis={isCrisis}
          />
        </div>
      )}
      
      {activeTab === 'music' && (
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Calming Music Recommendations</h2>
          <p className="text-gray-600 mb-6">
            Music can have a powerful effect on mood. Here are some tracks that may help you relax.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {music.map((track, index) => (
              <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Music className="w-6 h-6 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{track.title}</h3>
                  <p className="text-sm text-gray-600 truncate">{track.artist}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded">
                      {track.genre}
                    </span>
                    <span className="text-xs text-gray-500">{track.duration}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {activeTab === 'meditation' && (
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Guided Meditation Scripts</h2>
          <p className="text-gray-600 mb-6">
            Take a few minutes to practice mindfulness with these guided exercises.
          </p>
          <div className="space-y-4">
            {meditations.map((meditation, index) => (
              <details key={index} className="group bg-gray-50 rounded-lg">
                <summary className="flex items-center justify-between p-4 cursor-pointer list-none">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Leaf className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{meditation.title}</h3>
                      <p className="text-sm text-gray-600">{meditation.duration} - {meditation.description}</p>
                    </div>
                  </div>
                  <span className="text-gray-400 group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>
                <div className="px-4 pb-4">
                  <div className="bg-white rounded-lg p-4 mt-2 border">
                    <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                      {meditation.script}
                    </p>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Therapist
