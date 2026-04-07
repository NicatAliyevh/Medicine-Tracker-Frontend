import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { userApi } from '../api'

const AuthContext = createContext(null)

// Backend serializes the role field as "userRole" from the entity name.
// Normalize it to "role" here so every component can use user.role consistently.
const normalizeUser = (userData) => {
  if (!userData) return userData
  return {
    ...userData,
    role: userData.role ?? userData.userRole,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('accessToken')
    if (!token) { setLoading(false); return }
    try {
      const { data } = await userApi.getMe()
      setUser(normalizeUser(data.data))
    } catch {
      localStorage.clear()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchMe() }, [fetchMe])

  const login = (tokens, userData) => {
    localStorage.setItem('accessToken', tokens.accessToken)
    localStorage.setItem('refreshToken', tokens.refreshToken)
    setUser(normalizeUser(userData))
  }

  const logout = () => {
    localStorage.clear()
    setUser(null)
  }

  const refreshUser = fetchMe

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
