import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'light' | 'dark' | 'system'

interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  duration?: number
}

interface UIState {
  theme: Theme
  sidebarCollapsed: boolean
  isMobileSidebarOpen: boolean
  isLoading: boolean
  loadingText: string
  toasts: ToastMessage[]
  modal: {
    isOpen: boolean
    type: string | null
    data: unknown
  }
}

interface UIActions {
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  toggleMobileSidebar: () => void
  setMobileSidebarOpen: (open: boolean) => void
  setLoading: (loading: boolean, text?: string) => void
  addToast: (toast: Omit<ToastMessage, 'id'>) => string
  removeToast: (id: string) => void
  clearToasts: () => void
  openModal: (type: string, data?: unknown) => void
  closeModal: () => void
  setModalData: (data: unknown) => void
}

let toastId = 0

export const useUIStore = create<UIState & UIActions>()(
  persist(
    (set, get) => ({
      theme: 'system',
      sidebarCollapsed: false,
      isMobileSidebarOpen: false,
      isLoading: false,
      loadingText: '加载中...',
      toasts: [],
      modal: {
        isOpen: false,
        type: null,
        data: null,
      },

      setTheme: (theme: Theme) => set({ theme }),

      toggleTheme: () => {
        const { theme } = get()
        const themes: Theme[] = ['light', 'dark', 'system']
        const currentIndex = themes.indexOf(theme)
        const nextIndex = (currentIndex + 1) % themes.length
        set({ theme: themes[nextIndex] })
      },

      toggleSidebar: () => {
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }))
      },

      setSidebarCollapsed: (collapsed: boolean) => {
        set({ sidebarCollapsed: collapsed })
      },

      toggleMobileSidebar: () => {
        set((state) => ({ isMobileSidebarOpen: !state.isMobileSidebarOpen }))
      },

      setMobileSidebarOpen: (open: boolean) => {
        set({ isMobileSidebarOpen: open })
      },

      setLoading: (loading: boolean, text = '加载中...') => {
        set({ isLoading: loading, loadingText: text })
      },

      addToast: (toast: Omit<ToastMessage, 'id'>) => {
        const id = `toast-${++toastId}`
        const newToast: ToastMessage = {
          id,
          duration: 3000,
          ...toast,
        }
        set((state) => ({ toasts: [...state.toasts, newToast] }))

        if (newToast.duration && newToast.duration > 0) {
          setTimeout(() => {
            get().removeToast(id)
          }, newToast.duration)
        }

        return id
      },

      removeToast: (id: string) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }))
      },

      clearToasts: () => set({ toasts: [] }),

      openModal: (type: string, data = null) => {
        set({
          modal: {
            isOpen: true,
            type,
            data,
          },
        })
      },

      closeModal: () => {
        set((state) => ({
          modal: {
            ...state.modal,
            isOpen: false,
          },
        }))
      },

      setModalData: (data: unknown) => {
        set((state) => ({
          modal: {
            ...state.modal,
            data,
          },
        }))
      },
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
)
