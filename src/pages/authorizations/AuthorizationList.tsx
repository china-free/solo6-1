import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  FileImage,
  Ban,
  RefreshCw,
  Filter,
} from 'lucide-react'
import { useAuthorizations } from '@/hooks/useAuthorizations'
import { usePartners } from '@/hooks/usePartners'
import { useAuthStore } from '@/store'
import { formatDate } from '@/utils/format'
import type { Authorization, AuthorizationStatus, Partner } from '@/types'

const statusTabs: { key: string; label: string; value: AuthorizationStatus | '' }[] = [
  { key: 'all', label: '全部', value: '' },
  { key: 'active', label: '有效', value: 'active' },
  { key: 'expired', label: '已过期', value: 'expired' },
  { key: 'revoked', label: '已撤销', value: 'revoked' },
  { key: 'pending_renewal', label: '待续期', value: 'pending_renewal' },
]

const statusConfig: Record<AuthorizationStatus, { label: string; className: string }> = {
  active: { label: '有效', className: 'bg-green-100 text-green-800' },
  expired: { label: '已过期', className: 'bg-gray-100 text-gray-800' },
  revoked: { label: '已撤销', className: 'bg-red-100 text-red-800' },
  pending_renewal: { label: '待续期', className: 'bg-yellow-100 text-yellow-800' },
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

export default function AuthorizationList() {
  const navigate = useNavigate()
  const { loading, getAuthorizationList, revokeAuthorization, renewAuthorization } = useAuthorizations()
  const { getPartnerList } = usePartners()
  const { hasRole } = useAuthStore()

  const [list, setList] = useState<Authorization[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [activeTab, setActiveTab] = useState<string>('all')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedPartner, setSelectedPartner] = useState<string>('')
  const [partners, setPartners] = useState<Partner[]>([])

  const canManage = hasRole(['admin', 'producer'])

  const fetchPartners = async () => {
    try {
      const data = await getPartnerList({ pageSize: 100 })
      setPartners(data.items || [])
    } catch {
      // error handled in hook
    }
  }

  const fetchList = async () => {
    try {
      const statusFilter = statusTabs.find((t) => t.key === activeTab)?.value
      const data = await getAuthorizationList({
        page,
        pageSize,
        status: statusFilter || undefined,
        partnerId: selectedPartner || undefined,
      })
      setList(data.items || [])
      setTotal(data.total || 0)
    } catch {
      // error handled in hook
    }
  }

  useEffect(() => {
    fetchPartners()
  }, [])

  useEffect(() => {
    fetchList()
  }, [page, activeTab, selectedPartner])

  const handleTabChange = (key: string) => {
    setActiveTab(key)
    setPage(1)
  }

  const handleRevoke = async (id: string) => {
    if (!window.confirm('确定撤销该授权吗？')) return

    try {
      await revokeAuthorization(id)
      fetchList()
    } catch {
      // error handled in hook
    }
  }

  const handleRenew = async (id: string) => {
    const newEndDate = window.prompt('请输入新的结束日期 (YYYY-MM-DD):')
    if (!newEndDate) return

    try {
      await renewAuthorization(id, newEndDate)
      fetchList()
    } catch {
      // error handled in hook
    }
  }

  const totalPages = Math.ceil(total / pageSize)

  const filteredList = searchKeyword
    ? list.filter(
        (item) =>
          item.materialTitle.toLowerCase().includes(searchKeyword.toLowerCase()) ||
          item.partnerName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
          item.scope.toLowerCase().includes(searchKeyword.toLowerCase())
      )
    : list

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">授权管理</h1>
        {canManage && (
          <button
            onClick={() => navigate('/authorizations/new')}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} />
            新增授权
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="border-b px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {statusTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.key
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 border-b flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索素材名称、合作方、授权范围..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-500" />
            <select
              value={selectedPartner}
              onChange={(e) => {
                setSelectedPartner(e.target.value)
                setPage(1)
              }}
              className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="">全部合作方</option>
              {partners.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  素材
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  合作方
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  授权范围
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  有效期
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  剩余天数 / 进度
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                    <p className="mt-2 text-gray-500">加载中...</p>
                  </td>
                </tr>
              ) : filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                    暂无数据
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => {
                  const remainingDays = getRemainingDays(item.endDate)
                  const progressPercent = getProgressPercent(item.startDate, item.endDate)
                  const progressColor = getProgressColor(progressPercent, item.status)

                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-16 flex-shrink-0 overflow-hidden rounded bg-gray-100 flex items-center justify-center">
                            {item.materialThumbnail ? (
                              <img
                                src={item.materialThumbnail}
                                alt={item.materialTitle}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <FileImage className="h-6 w-6 text-gray-400" />
                            )}
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {item.materialTitle}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {item.partnerName}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                        {item.scope}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        <div>
                          <p>{formatDate(item.startDate, 'YYYY-MM-DD')}</p>
                          <p className="text-gray-400">至 {formatDate(item.endDate, 'YYYY-MM-DD')}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-40">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-gray-600">
                              {item.status === 'active'
                                ? remainingDays > 0
                                  ? `剩余 ${remainingDays} 天`
                                  : '已到期'
                                : '-'}
                            </span>
                            <span className="text-xs text-gray-500">
                              {item.status === 'active' ? `${progressPercent}%` : ''}
                            </span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${progressColor}`}
                              style={{ width: `${item.status === 'active' ? progressPercent : 0}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[item.status].className}`}
                        >
                          {statusConfig[item.status].label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {}}
                            className="text-gray-500 hover:text-blue-600 transition-colors"
                            title="查看详情"
                          >
                            <Eye size={16} />
                          </button>

                          {canManage && item.status === 'active' && (
                            <>
                              <button
                                onClick={() => handleRenew(item.id)}
                                className="text-yellow-600 hover:text-yellow-700 transition-colors"
                                title="续期"
                              >
                                <RefreshCw size={16} />
                              </button>
                              <button
                                onClick={() => handleRevoke(item.id)}
                                className="text-red-600 hover:text-red-700 transition-colors"
                                title="撤销"
                              >
                                <Ban size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <div className="text-sm text-gray-500">
              共 {total} 条，第 {page} / {totalPages} 页
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded border text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded border text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
