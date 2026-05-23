import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
})

export const uploadPDF = async (file, onProgress) => {
  const form = new FormData()
  form.append('file', file)
  const { data } = await api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress) onProgress(Math.round((e.loaded / e.total) * 100))
    },
  })
  return data
}

export const sendChat = async (sessionId, question) => {
  const { data } = await api.post('/chat', { session_id: sessionId, question })
  return data
}

export const clearSession = async (sessionId) => {
  await api.delete(`/session/${sessionId}`)
}

export const checkHealth = async () => {
  const { data } = await api.get('/health')
  return data
}
