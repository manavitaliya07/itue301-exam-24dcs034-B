import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('medislot_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.localStorage.getItem('medislot_token')) {
      window.dispatchEvent(new Event('medislot:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const response = error.response?.data
  if (Array.isArray(response?.errors) && response.errors.length > 0) {
    return response.errors.join(' ')
  }
  return response?.message || fallback
}

export default api
