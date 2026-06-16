import { Routes, Route, Navigate } from 'react-router-dom'
import { RequireAuth, GuestOnly } from './guards'
import { routes } from './routes'
import MainLayout from '@/components/layout/MainLayout'
import Login from '@/pages/login/Login'
import { lazy, Suspense } from 'react'
import { RefreshCw } from 'lucide-react'

const pageComponents: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  Dashboard: lazy(() => import('@/pages/dashboard/Dashboard')),
  MaterialList: lazy(() => import('@/pages/materials/MaterialList')),
  MaterialDetail: lazy(() => import('@/pages/materials/MaterialDetail')),
  MaterialNew: lazy(() => import('@/pages/materials/MaterialNew')),
  BorrowList: lazy(() => import('@/pages/borrow/BorrowList')),
  BorrowApply: lazy(() => import('@/pages/borrow/BorrowApply')),
  AuthorizationList: lazy(() => import('@/pages/authorizations/AuthorizationList')),
  AuthorizationNew: lazy(() => import('@/pages/authorizations/AuthorizationNew')),
  PartnerList: lazy(() => import('@/pages/partners/PartnerList')),
  MyMaterials: lazy(() => import('@/pages/materials/MyMaterials')),
  Profile: lazy(() => import('@/pages/profile/Profile')),
  Login: lazy(() => import('@/pages/login/Login')),
}

const PageLoader = () => (
  <div className="flex items-center justify-center h-full">
    <div className="text-center">
      <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-2" />
      <p className="text-gray-500">加载中...</p>
    </div>
  </div>
)

const loadComponent = (componentName: string) => {
  const LazyComponent = pageComponents[componentName]
  
  if (LazyComponent) {
    const PageComponent = (props: Record<string, unknown>) => (
      <Suspense fallback={<PageLoader />}>
        <LazyComponent {...props} />
      </Suspense>
    )
    PageComponent.displayName = componentName
    return PageComponent
  }

  const PageComponent = () => {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">{componentName}</h1>
          <p className="text-gray-500">页面开发中...</p>
        </div>
      </div>
    )
  }
  PageComponent.displayName = componentName
  return PageComponent
}

const renderRoutes = (routeList: typeof routes) => {
  return routeList.map((route) => {
    if (route.redirect) {
      return (
        <Route
          key={route.path}
          path={route.path}
          element={<Navigate to={route.redirect} replace />}
        />
      )
    }

    if (route.children && route.children.length > 0) {
      const childRoutes = renderRoutes(route.children)
      if (route.roles) {
        return (
          <Route key={route.path} element={<RequireAuth roles={route.roles} />}>
            {childRoutes}
          </Route>
        )
      }
      return <Route key={route.path}>{childRoutes}</Route>
    }

    const Component = route.component ? loadComponent(route.component) : null

    if (!Component) {
      return null
    }

    const element = <Component />

    if (route.roles) {
      return (
        <Route
          key={route.path}
          path={route.path}
          element={<RequireAuth roles={route.roles} />}
        >
          <Route index element={element} />
        </Route>
      )
    }

    return <Route key={route.path} path={route.path} element={element} />
  })
}

export function AppRouter() {
  const authRoutes = routes.filter((r) => r.path !== '/login')

  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<MainLayout />}>
          {renderRoutes(authRoutes)}
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export { routes, getMenuRoutes } from './routes'
export { RequireAuth, GuestOnly, useRouteGuard } from './guards'
