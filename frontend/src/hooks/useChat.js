import { useState, useCallback } from 'react'
import { sendChat } from '../api'

export function useChat(sessionId) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const addMessage = useCallback((role, content, sources = []) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), role, content, sources, timestamp: new Date() },
    ])
  }, [])

  const ask = useCallback(
    async (question) => {
      if (!sessionId || !question.trim()) return
      setError(null)
      addMessage('user', question)
      setLoading(true)

      try {
        const response = await sendChat(sessionId, question)
        addMessage('assistant', response.answer, response.sources)
      } catch (err) {
        const msg = err?.response?.data?.detail || 'Something went wrong. Please try again.'
        setError(msg)
        addMessage('assistant', `⚠️ ${msg}`)
      } finally {
        setLoading(false)
      }
    },
    [sessionId, addMessage]
  )

  const clearMessages = useCallback(() => setMessages([]), [])

  return { messages, loading, error, ask, clearMessages }
}
