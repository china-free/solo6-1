import type { UserRole } from '../../shared'

export interface RouteConfig {
  path: string
  name?: string
  component?: string
  icon?: string
  roles?: UserRole[]
  children?: RouteConfig[]
  hidden?: boolean
  redirect?: string
}

export const routes: RouteConfig[] = [
  {
    path: '/login',
    name: '登录',
    component: 'Login',
    hidden: true,
  },
  {
    path: '/',
    redirect: '/dashboard',
    hidden: true,
  },
  {
    path: '/dashboard',
    name: '仪表盘',
    icon: 'LayoutDashboard',
    component: 'Dashboard',
    roles: ['admin', 'producer', 'partner'],
  },
  {
    path: '/materials',
    name: '素材管理',
    icon: 'FolderOpen',
    roles: ['admin', 'producer'],
    children: [
      {
        path: '/materials',
        name: '素材列表',
        component: 'MaterialList',
      },
      {
        path: '/materials/new',
        name: '新增素材',
        component: 'MaterialNew',
        hidden: true,
      },
      {
        path: '/materials/:id',
        name: '素材详情',
        component: 'MaterialDetail',
        hidden: true,
      },
    ],
  },
  {
    path: '/borrow',
    name: '借用管理',
    icon: 'ClipboardList',
    roles: ['admin', 'producer', 'partner'],
    children: [
      {
        path: '/borrow',
        name: '借用列表',
        component: 'BorrowList',
      },
      {
        path: '/borrow/apply',
        name: '申请借用',
        component: 'BorrowApply',
        hidden: true,
      },
    ],
  },
  {
    path: '/authorizations',
    name: '授权管理',
    icon: 'ShieldCheck',
    roles: ['admin', 'producer'],
    children: [
      {
        path: '/authorizations',
        name: '授权列表',
        component: 'AuthorizationList',
      },
      {
        path: '/authorizations/new',
        name: '新增授权',
        component: 'AuthorizationNew',
        hidden: true,
      },
    ],
  },
  {
    path: '/partners',
    name: '合作方管理',
    icon: 'Users',
    component: 'PartnerList',
    roles: ['admin'],
  },
  {
    path: '/my-materials',
    name: '我的素材',
    icon: 'BookOpen',
    component: 'MyMaterials',
    roles: ['partner'],
  },
  {
    path: '/profile',
    name: '个人中心',
    icon: 'User',
    component: 'Profile',
    hidden: true,
    roles: ['admin', 'producer', 'partner'],
  },
]

export const getMenuRoutes = (roles: UserRole[]): RouteConfig[] => {
  return routes
    .filter((route) => !route.hidden && route.roles)
    .filter((route) => route.roles?.some((r) => roles.includes(r)))
    .map((route) => {
      if (route.children) {
        return {
          ...route,
          children: route.children.filter(
            (child) => !child.hidden
          ),
        }
      }
      return route
    })
}
