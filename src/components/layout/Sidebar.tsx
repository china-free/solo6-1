import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderOpen,
  ClipboardList,
  ShieldCheck,
  Users,
  BookOpen,
  User,
  ChevronLeft,
  ChevronRight,
  Film,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store'
import { useAuthStore } from '@/store'
import { getMenuRoutes } from '@/router/routes'
import type { RouteConfig } from '@/router/routes'

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  FolderOpen,
  ClipboardList,
  ShieldCheck,
  Users,
  BookOpen,
  User,
  Film,
}

interface SidebarProps {
  collapsed: boolean
}

export default function Sidebar({ collapsed }: SidebarProps) {
  const location = useLocation()
  const { user } = useAuthStore()
  const { toggleSidebar } = useUIStore()

  const menuRoutes = user?.role ? getMenuRoutes([user.role]) : []

  const isActive = (route: RouteConfig): boolean => {
    if (route.children && route.children.length > 0) {
      return route.children.some((child) => location.pathname === child.path)
    }
    return location.pathname === route.path
  }

  const getIcon = (iconName?: string) => {
    if (!iconName) return null
    const Icon = iconMap[iconName]
    return Icon ? <Icon size={20} /> : null
  }

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-white border-r border-neutral-200 transition-all duration-300',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      <div
        className={cn(
          'flex items-center h-16 px-4 border-b border-neutral-200',
          collapsed ? 'justify-center' : 'justify-between'
        )}
      >
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <Film size={18} className="text-white" />
            </div>
            <span className="font-semibold text-neutral-900">素材管理</span>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
            <Film size={18} className="text-white" />
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-1">
          {menuRoutes.map((route) => (
            <li key={route.path}>
              {route.children && route.children.length > 0 ? (
                <div className="space-y-1">
                  <div
                    className={cn(
                      'sidebar-item',
                      isActive(route) ? 'sidebar-item-active' : 'sidebar-item-inactive',
                      collapsed && 'justify-center px-2'
                    )}
                    title={route.name}
                  >
                    {getIcon(route.icon)}
                    {!collapsed && <span>{route.name}</span>}
                  </div>
                  {!collapsed && (
                    <ul className="ml-4 pl-4 border-l border-neutral-200 space-y-1 mt-1">
                      {route.children.map((child) => (
                        <li key={child.path}>
                          <NavLink
                            to={child.path}
                            className={({ isActive }) =>
                              cn(
                                'sidebar-item text-sm',
                                isActive
                                  ? 'sidebar-item-active'
                                  : 'sidebar-item-inactive'
                              )
                            }
                          >
                            {child.name}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <NavLink
                  to={route.path}
                  className={({ isActive }) =>
                    cn(
                      'sidebar-item',
                      isActive ? 'sidebar-item-active' : 'sidebar-item-inactive',
                      collapsed && 'justify-center px-2'
                    )
                  }
                  title={route.name}
                >
                  {getIcon(route.icon)}
                  {!collapsed && <span>{route.name}</span>}
                </NavLink>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-2 border-t border-neutral-200">
        <button
          onClick={toggleSidebar}
          className="w-full sidebar-item sidebar-item-inactive justify-center"
          title={collapsed ? '展开侧边栏' : '收起侧边栏'}
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          {!collapsed && <span>收起菜单</span>}
        </button>
      </div>
    </aside>
  )
}
