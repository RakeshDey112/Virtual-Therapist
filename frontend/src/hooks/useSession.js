import { useState, useEffect, useCallback } from 'react'

const generateSessionId = () => {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
}

export const useSession = () => {
  const [sessionId, setSessionId] = useState(() => {
    const stored = sessionStorage.getItem('sessionId')
    return stored || generateSessionId()
  })
  
  const [sessionData, setSessionData] = useState(() => {
    const stored = sessionStorage.getItem('sessionData')
    return stored ? JSON.parse(stored) : {
      tokens: [],
      answers: [],
      currentQuestion: 0,
      completed: false,
      result: null
    }
  })
  
  useEffect(() => {
    sessionStorage.setItem('sessionId', sessionId)
  }, [sessionId])
  
  useEffect(() => {
    sessionStorage.setItem('sessionData', JSON.stringify(sessionData))
  }, [sessionData])
  
  const addToken = useCallback((token) => {
    setSessionData(prev => ({
      ...prev,
      tokens: [...prev.tokens, token]
    }))
  }, [])
  
  const addAnswer = useCallback((questionId, answer, emotionData) => {
    setSessionData(prev => ({
      ...prev,
      answers: [...prev.answers, { questionId, answer, ...emotionData }],
      currentQuestion: prev.currentQuestion + 1
    }))
  }, [])
  
  const setResult = useCallback((result) => {
    setSessionData(prev => ({
      ...prev,
      completed: true,
      result: result
    }))
  }, [])
  
  const resetSession = useCallback(() => {
    const newId = generateSessionId()
    setSessionId(newId)
    setSessionData({
      tokens: [],
      answers: [],
      currentQuestion: 0,
      completed: false,
      result: null
    })
    sessionStorage.removeItem('sessionData')
  }, [])
  
  return {
    sessionId,
    sessionData,
    addToken,
    addAnswer,
    setResult,
    resetSession,
    isComplete: sessionData.tokens.length >= 9
  }
}

export default useSession
