import { useState, useEffect, useCallback } from 'react'
import { getCurrentUser, login as apiLogin, logout as apiLogout, type User } from '@/lib/api'

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  })

  const checkAuth = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }))
    try {
      const user = await getCurrentUser()
      setState({
        user,
        isLoading: false,
        isAuthenticated: !!user,
      })
    } catch {
      setState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
      })
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const login = async (username: string, password: string) => {
    const response = await apiLogin(username, password)
    setState({
      user: response.user,
      isLoading: false,
      isAuthenticated: true,
    })
    return response
  }

  const logout = () => {
    apiLogout()
    setState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    })
  }

  return {
    ...state,
    login,
    logout,
    checkAuth,
  }
}

