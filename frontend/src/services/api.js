import axios from 'axios'

const API_BASE = '/api/v1'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
})

export const emotionApi = {
  processFrame: async (sessionId, questionId, imageData) => {
    const response = await api.post('/video/frame', {
      session_id: sessionId,
      question_id: questionId,
      image_data: imageData
    })
    return response.data
  }
}

export const phq9Api = {
  getQuestions: async () => {
    const response = await api.get('/phq9/questions')
    return response.data
  },
  
  submitAnswer: async (sessionId, questionId, answer, emotionData) => {
    const response = await api.post('/phq9/answer', {
      session_id: sessionId,
      question_id: questionId,
      answer: answer,
      emotion_embedding: emotionData?.embedding || [],
      au_vector: emotionData?.au_vector || [],
      emotions: emotionData?.emotions || {}
    })
    return response.data
  },
  
  getSession: async (sessionId) => {
    const response = await api.get(`/phq9/session/${sessionId}`)
    return response.data
  }
}

export const depressionApi = {
  predict: async (sessionId, tokens) => {
    const response = await api.post('/predict/depression', {
      session_id: sessionId,
      tokens: tokens
    })
    return response.data
  },
  
  getResult: async (sessionId) => {
    const response = await api.get(`/predict/result/${sessionId}`)
    return response.data
  }
}

export const therapistApi = {
  chat: async (sessionId, message, depressionLevel, context) => {
    const response = await api.post('/therapist/chat', {
      session_id: sessionId,
      message: message,
      depression_level: depressionLevel,
      context: context
    })
    return response.data
  },
  
  getGreeting: async (sessionId, depressionLevel, severityScore) => {
    const response = await api.get(`/therapist/greeting/${sessionId}`, {
      params: { depression_level: depressionLevel, severity_score: severityScore }
    })
    return response.data
  },
  
  getHistory: async (sessionId) => {
    const response = await api.get(`/therapist/history/${sessionId}`)
    return response.data
  },
  
  getMusicRecommendations: async () => {
    const response = await api.get('/therapist/recommend/music')
    return response.data
  },
  
  getMeditationScripts: async () => {
    const response = await api.get('/therapist/recommend/meditation')
    return response.data
  }
}

export const feedbackApi = {
  submit: async (sessionId, rating, feedbackText, helpful) => {
    const response = await api.post('/feedback/submit', {
      session_id: sessionId,
      rating: rating,
      feedback_text: feedbackText,
      helpful: helpful
    })
    return response.data
  }
}

export default api
