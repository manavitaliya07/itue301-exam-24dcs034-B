import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AuthContext from './AuthContextValue'
const TOKEN_KEY = 'medislot_token'
const USER_KEY = 'medislot_user'

const loadStoredAuth = () => {
  try {
    const token = window.localStorage.getItem(TOKEN_KEY)
    const storedUser = window.localStorage.getItem(USER_KEY)
    if (!token || !storedUser) return { token: null, user: null }

    const user = JSON.parse(storedUser)
    if (!user || typeof user !== 'object' || !user.role) {
      window.localStorage.removeItem(TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
      return { token: null, user: null }
    }

    return { token, user }
  } catch (error) {
    console.error('Unable to restore the saved MediSlot login:', error)
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(USER_KEY)
    return { token: null, user: null }
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStoredAuth)
  const navigate = useNavigate()
  const location = useLocation()

  const login = useCallback((token, user) => {
    if (!token || !user?.role) {
      throw new Error('The server did not return valid login details.')
    }

    try {
      window.localStorage.setItem(TOKEN_KEY, token)
      window.localStorage.setItem(USER_KEY, JSON.stringify(user))
    } catch {
      window.localStorage.removeItem(TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
      throw new Error('Unable to save your login in this browser.')
    }

    setAuth({ token, user })
  }, [])

  const logout = useCallback(() => {
    try {
      window.localStorage.removeItem(TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
    } catch (error) {
      console.error('Unable to clear saved MediSlot login:', error)
    }
    setAuth({ token: null, user: null })
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      logout()
      if (location.pathname !== '/login') {
        navigate('/login', { replace: true })
      }
    }

    window.addEventListener('medislot:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('medislot:unauthorized', handleUnauthorized)
  }, [location.pathname, logout, navigate])

  const value = useMemo(() => ({
    user: auth.user,
    token: auth.token,
    role: auth.user?.role || null,
    login,
    logout,
  }), [auth, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
