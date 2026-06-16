import {
  LayoutDashboard,
  FolderOpen,
  ClipboardList,
  ShieldCheck,
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText,
  Activity,
  RefreshCw,
  ChevronRight,
  User,
  CalendarDays,
  AlertCircle,
  FileImage,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useDashboard } from '@/hooks/useDashboard'
import { useAuthStore } from '@/store'
import { formatDate, formatRelativeTime, calcDurationDays, formatDurationDays, calcDaysRemaining } from '@/utils/format'
import { cn } from '@/lib/utils'
import { CurrentStageBadge } from '@/components/ui/BorrowProcessTimeline'

interface StatCardProps {
  title: string
  value: number
  icon: React.ReactNode
  color: string
  bgColor: string
}

function StatCard({ title, value, icon, color, bgColor }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={cn('w-14 h-14 rounded-xl flex items-center justify-center', bgColor)}>
          <div className={cn('w-7 h-7', color)}>{icon}</div>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { data, loading, error, refresh } = useDashboard()
  const { hasRole } = useAuthStore()

  const isAdminOrProducer = hasRole(['admin', 'producer'])

  const statCards: StatCardProps[] = [
    {
      title: '素材总量',
      value: data.stats?.totalMaterials || 0,
      icon: <FolderOpen className="w-full h-full" />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: '在借数量',
      value: data.stats?.borrowedMaterials || 0,
      icon: <ClipboardList className="w-full h-full" />,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
    },
    {
      title: '即将到期授权',
      value: data.stats?.expiringAuthorizations || 0,
      icon: <ShieldCheck className="w-full h-full" />,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: '待审批申请',
      value: data.stats?.pendingBorrowRequests || 0,
      icon: <Clock className="w-full h-full" />,
      color: 'text-rose-600',
      bgColor: 'bg-rose-50',
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-2" />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-2" />
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={refresh}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            重试
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <LayoutDashboard className="w-6 h-6" />
            仪表盘
          </h1>
          <p className="text-gray-500 mt-1">欢迎回来，查看今日概览</p>
        </div>
        <button
          onClick={refresh}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          刷新
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <StatCard key={index} {...card} />
        ))}
      </div>

      {isAdminOrProducer && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-amber-500" />
              在借素材一览
            </h2>
            <button
              onClick={() => navigate('/borrow')}
              className="text-sm text-blue-500 hover:text-blue-600 flex items-center gap-1"
            >
              查看全部
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 max-h-[320px] overflow-y-auto">
            {data.activeBorrows.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-400" />
                <p>当前没有借出的素材</p>
              </div>
            ) : (
              data.activeBorrows.map((borrow) => {
                const borrowDays = borrow.approvedAt
                  ? calcDurationDays(borrow.approvedAt)
                  : 0
                const daysLeft = calcDaysRemaining(borrow.expectedReturnDate)
                const isOverdue = daysLeft < 0
                const isWarning = !isOverdue && daysLeft <= 3
                return (
                  <div
                    key={borrow.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => navigate(`/materials/${borrow.materialId}`)}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="h-10 w-14 flex-shrink-0 overflow-hidden rounded bg-gray-200 flex items-center justify-center">
                        {borrow.materialThumbnail ? (
                          <img
                            src={borrow.materialThumbnail}
                            alt={borrow.materialTitle}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <FileImage className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-gray-900 text-sm truncate">
                            {borrow.materialTitle}
                          </p>
                          <CurrentStageBadge
                            status={borrow.status}
                            requesterName={borrow.requesterName}
                          />
                        </div>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {borrow.requesterName}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="w-3 h-3" />
                            {borrow.projectName}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            已借 {formatDurationDays(borrowDays)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex-shrink-0 ml-3">
                      {isOverdue ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-red-50 text-red-700 rounded-md border border-red-100">
                          <AlertCircle className="w-3 h-3" />
                          已逾期 {Math.abs(daysLeft)} 天
                        </span>
                      ) : isWarning ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-amber-50 text-amber-700 rounded-md border border-amber-100">
                          <AlertCircle className="w-3 h-3" />
                          {daysLeft === 0 ? '今日到期' : `${daysLeft} 天后到期`}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-50 text-green-700 rounded-md">
                          {daysLeft} 天后归还
                        </span>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isAdminOrProducer && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-blue-500" />
                待办事项
              </h2>
              {hasRole('admin') && (
                <button
                  onClick={() => navigate('/borrow')}
                  className="text-sm text-blue-500 hover:text-blue-600 flex items-center gap-1"
                >
                  查看全部
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="space-y-3">
              {data.pendingRequests.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-400" />
                  <p>暂无待办事项</p>
                </div>
              ) : (
                data.pendingRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => navigate(`/borrow`)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                        <Clock className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{request.materialTitle}</p>
                        <p className="text-xs text-gray-500">
                          {request.requesterName} · {request.projectName}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-1 text-xs bg-amber-100 text-amber-700 rounded-full">
                      待审批
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              到期提醒
            </h2>
            <span className="text-xs text-gray-400">7天内到期</span>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {data.expiringItems.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <ShieldCheck className="w-12 h-12 mx-auto mb-2 text-green-400" />
                <p>暂无即将到期项目</p>
              </div>
            ) : (
              data.expiringItems.map((item) => {
                const daysLeft = Math.ceil(
                  (new Date(item.date).getTime() - new Date().getTime()) /
                    (1000 * 60 * 60 * 24)
                )
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-10 h-10 rounded-lg flex items-center justify-center',
                          item.type === 'authorization'
                            ? 'bg-purple-100'
                            : 'bg-blue-100'
                        )}
                      >
                        {item.type === 'authorization' ? (
                          <ShieldCheck className="w-5 h-5 text-purple-600" />
                        ) : (
                          <ClipboardList className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{item.title}</p>
                        <p className="text-xs text-gray-500">
                          {item.type === 'authorization'
                            ? `授权给 ${item.partnerName}`
                            : `借调人: ${item.requesterName}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={cn(
                          'px-2 py-1 text-xs rounded-full',
                          daysLeft <= 2
                            ? 'bg-red-100 text-red-700'
                            : 'bg-orange-100 text-orange-700'
                        )}
                      >
                        {daysLeft}天后到期
                      </span>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(item.date, 'MM-DD')}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-blue-500" />
          最近动态
        </h2>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200" />
          <div className="space-y-4">
            {data.recentActivities.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <FileText className="w-12 h-12 mx-auto mb-2" />
                <p>暂无动态</p>
              </div>
            ) : (
              data.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4 relative pl-8">
                  <div
                    className={cn(
                      'absolute left-2 w-4 h-4 rounded-full border-2 border-white',
                      activity.type === 'borrow'
                        ? 'bg-blue-500'
                        : 'bg-purple-500'
                    )}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-gray-900">{activity.title}</p>
                      <span className="text-xs text-gray-400">
                        {formatRelativeTime(activity.time)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{activity.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
