import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Lock, User, Eye, EyeOff, Shield, Film, Handshake } from 'lucide-react'
import { useAuthStore } from '@/store'
import { cn } from '@/lib/utils'
import type { UserRole } from '../../../shared'

const roleTabs: { role: UserRole; label: string; icon: typeof Shield; description: string }[] = [
  { role: 'admin', label: '管理员', icon: Shield, description: '系统管理与全局控制' },
  { role: 'producer', label: '制片', icon: Film, description: '素材与项目管理' },
  { role: 'partner', label: '协作方', icon: Handshake, description: '素材授权与合作' },
]

export default function Login() {
  const [activeRole, setActiveRole] = useState<UserRole>('admin')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const { login, isLoading, error, clearError } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const from = (location.state as { from?: string })?.from || '/dashboard'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    try {
      await login({ username, password, role: activeRole })
      navigate(from, { replace: true })
    } catch {
      // 错误已在 store 中处理
    }
  }

  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role)
    clearError()
  }

  const fillTestAccount = () => {
    const accounts: Record<UserRole, { username: string; password: string }> = {
      admin: { username: 'admin', password: 'admin123' },
      producer: { username: 'producer', password: 'producer123' },
      partner: { username: 'partner', password: 'partner123' },
    }
    setUsername(accounts[activeRole].username)
    setPassword(accounts[activeRole].password)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">素材管理系统</h1>
          <p className="text-primary-200">高效管理、安全授权、便捷协作</p>
        </div>

        <div className="card p-8 animate-fade-in">
          <div className="flex gap-2 mb-6">
            {roleTabs.map(({ role, label, icon: Icon }) => (
              <button
                key={role}
                onClick={() => handleRoleChange(role)}
                className={cn(
                  'flex-1 flex flex-col items-center gap-1.5 py-3 px-2 rounded-lg transition-all duration-200',
                  activeRole === role
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                )}
              >
                <Icon size={20} />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>

          <p className="text-center text-sm text-neutral-500 mb-6">
            {roleTabs.find((r) => r.role === activeRole)?.description}
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="input-label">账号</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入账号"
                  className="input pl-10"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="input-label">密码</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="input pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-sm text-danger-600 bg-danger-50 px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !username || !password}
              className="btn-primary btn-lg w-full"
            >
              {isLoading ? '登录中...' : '登 录'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-neutral-200">
            <p className="text-xs text-neutral-500 mb-2">测试账号（点击填充）：</p>
            <button
              type="button"
              onClick={fillTestAccount}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
            >
              填充{roleTabs.find((r) => r.role === activeRole)?.label}测试账号
            </button>
            <p className="text-xs text-neutral-400 mt-1">
              管理员：admin / admin123
              <br />
              制片：producer / producer123
              <br />
              协作方：partner / partner123
            </p>
          </div>
        </div>

        <p className="text-center text-primary-300/60 text-sm mt-8">
          © 2026 素材管理系统. All rights reserved.
        </p>
      </div>
    </div>
  )
}
