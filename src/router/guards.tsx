import { useEffect } from 'react'
import { useLocation, useNavigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store'
import type { UserRole } from '../../shared'

interface RequireAuthProps {
  roles?: UserRole[]
}

export function RequireAuth({ roles }: RequireAuthProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, hasRole } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', {
        replace: true,
        state: { from: location.pathname },
      })
      return
    }

    if (roles && roles.length > 0 && !hasRole(roles)) {
      navigate('/dashboard', { replace: true })
    }
  }, [isAuthenticated, hasRole, roles, location.pathname, navigate])

  if (!isAuthenticated) {
    return null
  }

  if (roles && roles.length > 0 && !hasRole(roles)) {
    return null
  }

  return <Outlet />
}

export function GuestOnly() {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const from = (location.state as { from?: string })?.from || '/dashboard'

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, navigate, from])

  if (isAuthenticated) {
    return null
  }

  return <Outlet />
}

export function useRouteGuard() {
  const { isAuthenticated, hasRole, user } = useAuthStore()

  const canAccess = (roles?: UserRole[]): boolean => {
    if (!isAuthenticated) return false
    if (!roles || roles.length === 0) return true
    return hasRole(roles)
  }

  const getDefaultRoute = (): string => {
    if (!isAuthenticated || !user) return '/login'

    switch (user.role) {
      case 'admin':
        return '/dashboard'
      case 'producer':
        return '/dashboard'
      case 'partner':
        return '/dashboard'
      default:
        return '/login'
    }
  }

  return {
    canAccess,
    getDefaultRoute,
  }
}
