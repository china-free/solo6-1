import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Bell, User, LogOut, Settings, ChevronDown, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore, useUIStore } from '@/store'
import { routes } from '@/router/routes'

interface HeaderProps {
  title?: string
}

export default function Header({ title }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const notificationRef = useRef<HTMLDivElement>(null)
  const { user, logout } = useAuthStore()
  const { toggleMobileSidebar } = useUIStore()
  const navigate = useNavigate()

  const getPageTitle = () => {
    if (title) return title
    const path = window.location.pathname
    for (const route of routes) {
      if (route.children) {
        for (const child of route.children) {
          if (child.path === path && !child.hidden) {
            return child.name
          }
        }
      }
      if (route.path === path && !route.hidden) {
        return route.name
      }
    }
    return ''
  }

  const getRoleLabel = () => {
    const roleMap: Record<string, string> = {
      admin: '管理员',
      producer: '制片',
      partner: '协作方',
    }
    return roleMap[user?.role || ''] || user?.role
  }

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setNotificationOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleMobileSidebar}
          className="lg:hidden p-2 -ml-2 rounded-lg text-neutral-500 hover:bg-neutral-100 transition-colors"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-semibold text-neutral-900">{getPageTitle()}</h1>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        <div className="hidden md:block relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索..."
            className="w-48 lg:w-64 pl-9 pr-3 py-2 text-sm bg-neutral-100 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
          />
        </div>

        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => {
              setNotificationOpen(!notificationOpen)
              setUserMenuOpen(false)
            }}
            className="relative p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-colors"
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger-500 rounded-full" />
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-card-lg border border-neutral-200 z-50 animate-fade-in">
              <div className="px-4 py-3 border-b border-neutral-200">
                <h3 className="font-medium text-neutral-900">通知</h3>
              </div>
              <div className="max-h-80 overflow-y-auto">
                <div className="px-4 py-3 hover:bg-neutral-50 cursor-pointer border-b border-neutral-100">
                  <p className="text-sm text-neutral-700">新的借用申请待审批</p>
                  <p className="text-xs text-neutral-400 mt-1">5 分钟前</p>
                </div>
                <div className="px-4 py-3 hover:bg-neutral-50 cursor-pointer border-b border-neutral-100">
                  <p className="text-sm text-neutral-700">授权即将到期提醒</p>
                  <p className="text-xs text-neutral-400 mt-1">1 小时前</p>
                </div>
                <div className="px-4 py-3 hover:bg-neutral-50 cursor-pointer">
                  <p className="text-sm text-neutral-700">素材审核已通过</p>
                  <p className="text-xs text-neutral-400 mt-1">2 小时前</p>
                </div>
              </div>
              <div className="px-4 py-2 border-t border-neutral-200">
                <button className="w-full text-sm text-primary-600 hover:text-primary-700 font-medium">
                  查看全部
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => {
              setUserMenuOpen(!userMenuOpen)
              setNotificationOpen(false)
            }}
            className="flex items-center gap-2 p-1.5 pl-2 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
              <User size={16} className="text-primary-600" />
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-neutral-900">{user?.name || user?.username}</p>
              <p className="text-xs text-neutral-500">{getRoleLabel()}</p>
            </div>
            <ChevronDown size={16} className="hidden md:block text-neutral-400" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-card-lg border border-neutral-200 z-50 animate-fade-in">
              <div className="px-4 py-3 border-b border-neutral-200">
                <p className="font-medium text-neutral-900">{user?.name || user?.username}</p>
                <p className="text-sm text-neutral-500">{user?.email}</p>
              </div>
              <div className="py-1">
                <button
                  onClick={() => {
                    setUserMenuOpen(false)
                    navigate('/profile')
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  <User size={16} />
                  个人中心
                </button>
                <button
                  onClick={() => setUserMenuOpen(false)}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  <Settings size={16} />
                  设置
                </button>
              </div>
              <div className="border-t border-neutral-200 py-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-danger-600 hover:bg-danger-50 transition-colors"
                >
                  <LogOut size={16} />
                  退出登录
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
