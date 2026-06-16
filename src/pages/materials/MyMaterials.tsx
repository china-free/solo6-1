import { useState, useEffect } from 'react'
import {
  Search,
  FileImage,
  Video,
  Music,
  FileText,
  Package,
  Loader2,
  Clock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { useAuthorizations } from '@/hooks/useAuthorizations'
import { formatDate } from '@/utils/format'
import type { Authorization, AuthorizationStatus, MaterialType } from '@/types'

const typeIcons: Record<MaterialType, typeof FileImage> = {
  video: Video,
  audio: Music,
  image: FileImage,
  document: FileText,
  other: Package,
}

const typeLabels: Record<MaterialType, string> = {
  video: '视频',
  audio: '音频',
  image: '图片',
  document: '文档',
  other: '其他',
}

const statusConfig: Record<AuthorizationStatus, { label: string; className: string; icon: typeof ShieldCheck }> = {
  active: { label: '有效', className: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  expired: { label: '已过期', className: 'bg-gray-100 text-gray-800', icon: Clock },
  revoked: { label: '已撤销', className: 'bg-red-100 text-red-800', icon: AlertCircle },
  pending_renewal: { label: '待续期', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
}

const getRemainingDays = (endDate: string): number => {
  const end = new Date(endDate)
  const now = new Date()
  const diff = end.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

const getProgressPercent = (startDate: string, endDate: string): number => {
  const start = new Date(startDate).getTime()
  const end = new Date(endDate).getTime()
  const now = Date.now()

  if (now <= start) return 100
  if (now >= end) return 0

  const total = end - start
  const remaining = end - now
  return Math.round((remaining / total) * 100)
}

const getProgressColor = (percent: number, status: AuthorizationStatus): string => {
  if (status !== 'active') return 'bg-gray-300'
  if (percent > 50) return 'bg-green-500'
  if (percent > 20) return 'bg-yellow-500'
  return 'bg-red-500'
}

export default function MyMaterials() {
  const { loading, getAuthorizationList } = useAuthorizations()

  const [list, setList] = useState<Authorization[]>([])
  const [searchKeyword, setSearchKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')

  const fetchList = async () => {
    try {
      const data = await getAuthorizationList({
        pageSize: 100,
        status: statusFilter || undefined,
      })
      setList(data.items || [])
    } catch {
      // error handled in hook
    }
  }

  useEffect(() => {
    fetchList()
  }, [statusFilter])

  const filteredList = searchKeyword
    ? list.filter(
        (item) =>
          item.materialTitle.toLowerCase().includes(searchKeyword.toLowerCase()) ||
          item.scope.toLowerCase().includes(searchKeyword.toLowerCase())
      )
    : list

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">我的授权素材</h1>
        <p className="mt-1 text-gray-500">查看已授权给我方的素材资源</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-4 border-b flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索素材名称、授权范围..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="">全部状态</option>
            <option value="active">有效</option>
            <option value="expired">已过期</option>
            <option value="revoked">已撤销</option>
            <option value="pending_renewal">待续期</option>
          </select>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="py-16 text-center">
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-blue-600" />
              <p className="mt-3 text-gray-500">加载中...</p>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="py-16 text-center">
              <FileImage className="mx-auto h-16 w-16 text-gray-300" />
              <p className="mt-3 text-gray-500">暂无授权素材</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredList.map((item) => {
                const remainingDays = getRemainingDays(item.endDate)
                const progressPercent = getProgressPercent(item.startDate, item.endDate)
                const progressColor = getProgressColor(progressPercent, item.status)
                const StatusIcon = statusConfig[item.status].icon
                const TypeIcon = typeIcons[item.materialType] || Package

                return (
                  <div
                    key={item.id}
                    className="bg-white border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="relative aspect-video bg-gray-100 flex items-center justify-center">
                      {item.materialThumbnail ? (
                        <img
                          src={item.materialThumbnail}
                          alt={item.materialTitle}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <TypeIcon className="h-12 w-12 text-gray-400" />
                      )}
                      <div className="absolute top-2 left-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusConfig[item.status].className}`}
                        >
                          <StatusIcon size={12} />
                          {statusConfig[item.status].label}
                        </span>
                      </div>
                      <div className="absolute top-2 right-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-white/90 text-gray-700 backdrop-blur-sm">
                          {typeLabels[item.materialType]}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="font-medium text-gray-900 truncate" title={item.materialTitle}>
                        {item.materialTitle}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500 truncate" title={item.scope}>
                        {item.scope}
                      </p>

                      <div className="mt-3 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">授权有效期</span>
                          <span className="text-gray-700">
                            {formatDate(item.startDate, 'YYYY-MM-DD')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">至</span>
                          <span className="text-gray-700">
                            {formatDate(item.endDate, 'YYYY-MM-DD')}
                          </span>
                        </div>
                      </div>

                      {item.status === 'active' && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-gray-500">
                              剩余 {remainingDays > 0 ? remainingDays : 0} 天
                            </span>
                            <span className="text-xs text-gray-500">{progressPercent}%</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${progressColor}`}
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {item.usageRestriction && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-xs text-gray-500 line-clamp-2" title={item.usageRestriction}>
                            使用限制：{item.usageRestriction}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
