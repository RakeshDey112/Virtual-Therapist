import { Link } from 'react-router-dom'
import { Brain, Camera, ClipboardCheck, MessageCircle, Shield, Heart, Activity } from 'lucide-react'

function Home() {
  const features = [
    {
      icon: Camera,
      title: 'Facial Emotion Analysis',
      description: 'Advanced AI analyzes your facial expressions in real-time during the assessment.'
    },
    {
      icon: ClipboardCheck,
      title: 'PHQ-9 Assessment',
      description: 'Clinically validated questionnaire used by mental health professionals worldwide.'
    },
    {
      icon: Brain,
      title: 'Multimodal AI Fusion',
      description: 'Combines video emotion data with questionnaire responses for accurate results.'
    },
    {
      icon: MessageCircle,
      title: 'AI Virtual Therapist',
      description: 'Get immediate support and coping strategies from our AI-powered therapist.'
    }
  ]
  
  return (
    <div className="max-w-6xl mx-auto">
      <section className="text-center py-16 md:py-24">
        <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
          <Shield className="w-4 h-4" />
          100% Private & Confidential
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
          Understand Your Mental Health
          <span className="block text-primary-600 mt-2">With AI-Powered Assessment</span>
        </h1>
        
        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
          MindScan uses advanced multimodal AI to analyze your emotional state through 
          facial expressions and a clinically validated questionnaire, providing personalized 
          insights and support.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/assessment" className="btn-primary text-lg px-8 py-4">
            Start Free Assessment
          </Link>
          <Link to="/dashboard" className="btn-secondary text-lg px-8 py-4">
            View Dashboard
          </Link>
        </div>
        
        <p className="text-sm text-gray-500 mt-6 flex items-center justify-center gap-2">
          <Heart className="w-4 h-4 text-red-400" />
          Takes only 5-10 minutes. No signup required.
        </p>
      </section>
      
      <section className="py-16">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-12">
          How It Works
        </h2>
        
        <div className="grid md:grid-cols-4 gap-8">
          {[
            { step: 1, title: 'Enable Camera', desc: 'Allow webcam access for emotion analysis' },
            { step: 2, title: 'Answer Questions', desc: 'Complete the 9-question PHQ-9 assessment' },
            { step: 3, title: 'AI Analysis', desc: 'Our AI processes your responses and emotions' },
            { step: 4, title: 'Get Support', desc: 'Receive results and talk to our AI therapist' }
          ].map(({ step, title, desc }) => (
            <div key={step} className="text-center">
              <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                {step}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>
      
      <section className="py-16">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-12">
          Advanced Features
        </h2>
        
        <div className="grid md:grid-cols-2 gap-6">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="card flex gap-4">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                <p className="text-sm text-gray-600">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      
      <section className="py-16">
        <div className="card bg-gradient-to-r from-primary-600 to-primary-700 text-white text-center">
          <Activity className="w-12 h-12 mx-auto mb-4 opacity-80" />
          <h2 className="text-2xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-primary-100 mb-6 max-w-xl mx-auto">
            Take the first step towards understanding your mental health. 
            Our assessment is free, private, and takes just a few minutes.
          </p>
          <Link 
            to="/assessment" 
            className="inline-block bg-white text-primary-600 font-semibold px-8 py-3 rounded-lg hover:bg-primary-50 transition-colors"
          >
            Begin Assessment Now
          </Link>
        </div>
      </section>
      
      <section className="py-8 text-center text-sm text-gray-500">
        <p className="max-w-2xl mx-auto">
          <strong>Disclaimer:</strong> MindScan is not a substitute for professional medical advice, 
          diagnosis, or treatment. If you're experiencing a mental health crisis, please contact 
          emergency services or a crisis helpline immediately.
        </p>
      </section>
    </div>
  )
}

export default Home
