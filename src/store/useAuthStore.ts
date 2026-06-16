import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '@/utils/request'
import type { User, LoginInput, LoginResponse } from '../../shared'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

interface AuthActions {
  login: (credentials: LoginInput) => Promise<void>
  logout: () => void
  fetchUser: () => Promise<void>
  setUser: (user: User) => void
  setToken: (token: string) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearError: () => void
  hasRole: (role: string | string[]) => boolean
}

interface ApiResponse<T> {
  success: boolean
  data: T
  error?: string
  message?: string
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials: LoginInput) => {
        set({ isLoading: true, error: null })
        try {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials),
          })

          const data: ApiResponse<LoginResponse> = await response.json()

          if (!response.ok || !data.success) {
            throw new Error(data.error || data.message || '登录失败')
          }

          set({
            user: data.data.user,
            token: data.data.token,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : '登录失败',
            isLoading: false,
          })
          throw err
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        })
      },

      fetchUser: async () => {
        try {
          const data = await api.get<User>('/auth/me')
          set({ user: data })
        } catch {
          // 获取失败，保持现有状态
        }
      },

      setUser: (user: User) => set({ user }),
      setToken: (token: string) => set({ token, isAuthenticated: !!token }),
      setLoading: (loading: boolean) => set({ isLoading: loading }),
      setError: (error: string | null) => set({ error }),
      clearError: () => set({ error: null }),

      hasRole: (role: string | string[]) => {
        const { user } = get()
        if (!user) return false
        if (Array.isArray(role)) {
          return role.some((r) => user.role === r)
        }
        return user.role === role
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
