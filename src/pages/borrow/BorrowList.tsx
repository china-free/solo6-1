import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  RotateCcw,
  Eye,
  Loader2,
  FileImage,
  Clock,
  User,
  CalendarDays,
  AlertCircle,
} from 'lucide-react'
import { useBorrow } from '@/hooks/useBorrow'
import { useAuthStore } from '@/store'
import { formatDate, calcDurationDays, formatDurationDays, calcDaysRemaining } from '@/utils/format'
import { BorrowProcessTimeline, CurrentStageBadge } from '@/components/ui/BorrowProcessTimeline'
import { cn } from '@/lib/utils'
import type { BorrowRequest, BorrowStatus } from '@/types'

const statusTabs: { key: string; label: string; value: BorrowStatus | '' }[] = [
  { key: 'all', label: '全部流程', value: '' },
  { key: 'in_progress', label: '进行中', value: 'in_progress' as unknown as BorrowStatus },
  { key: 'pending', label: '待审批', value: 'pending' },
  { key: 'approved', label: '使用中', value: 'approved' },
  { key: 'returned', label: '待回收', value: 'returned' },
  { key: 'done', label: '已完成', value: 'done' as unknown as BorrowStatus },
]

export default function BorrowList() {
  const navigate = useNavigate()
  const { loading, getBorrowList, approveBorrow, returnBorrow, confirmReturn } = useBorrow()
  const { user, hasRole } = useAuthStore()

  const [list, setList] = useState<BorrowRequest[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [activeTab, setActiveTab] = useState<string>('all')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const isAdmin = hasRole('admin')
  const isProducer = hasRole('producer')
  const canApprove = isAdmin || isProducer
  const canReturn = isProducer || hasRole('partner')

  const fetchList = async () => {
    try {
      const tabKey = statusTabs.find((t) => t.key === activeTab)?.key
      let statusFilter: BorrowStatus | undefined

      if (tabKey === 'in_progress') {
        statusFilter = undefined
      } else if (tabKey === 'done') {
        statusFilter = undefined
      } else {
        statusFilter = statusTabs.find((t) => t.key === activeTab)?.value || undefined
        if (statusFilter === ('in_progress' as unknown as BorrowStatus)) {
          statusFilter = undefined
        }
      }

      const data = await getBorrowList({
        page,
        pageSize,
        status: statusFilter,
      })

      let items = data.items || []

      if (tabKey === 'in_progress') {
        items = items.filter((b) => ['pending', 'approved', 'returned'].includes(b.status))
      } else if (tabKey === 'done') {
        items = items.filter((b) => ['rejected', 'confirmed'].includes(b.status))
      }

      setList(items)
      setTotal(data.total || 0)
    } catch {
      // error handled in hook
    }
  }

  useEffect(() => {
    fetchList()
  }, [page, activeTab])

  const handleTabChange = (key: string) => {
    setActiveTab(key)
    setPage(1)
  }

  const handleApprove = async (id: string, approved: boolean) => {
    const confirmText = approved ? '确定通过该借调申请吗？' : '确定驳回该借调申请吗？'
    if (!window.confirm(confirmText)) return

    try {
      await approveBorrow(id, { approved })
      fetchList()
    } catch {
      // error handled in hook
    }
  }

  const handleReturn = async (id: string) => {
    if (!window.confirm('确定归还该素材吗？')) return

    try {
      await returnBorrow(id)
      fetchList()
    } catch {
      // error handled in hook
    }
  }

  const handleConfirmReturn = async (id: string) => {
    if (!window.confirm('确定确认归还吗？')) return

    try {
      await confirmReturn(id)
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
          item.projectName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
          item.requesterName.toLowerCase().includes(searchKeyword.toLowerCase())
      )
    : list

  const getBorrowDuration = (borrow: BorrowRequest) => {
    if (borrow.status === 'confirmed' && borrow.actualReturnDate && borrow.approvedAt) {
      return formatDurationDays(calcDurationDays(borrow.approvedAt, borrow.actualReturnDate))
    }
    if (borrow.status === 'approved' && borrow.approvedAt) {
      return formatDurationDays(calcDurationDays(borrow.approvedAt))
    }
    return null
  }

  const getOverdueInfo = (borrow: BorrowRequest) => {
    if (borrow.status !== 'approved') return null
    const daysLeft = calcDaysRemaining(borrow.expectedReturnDate)
    if (daysLeft < 0) {
      return { overdue: true, days: Math.abs(daysLeft), text: `已逾期 ${Math.abs(daysLeft)} 天` }
    }
    if (daysLeft <= 3) {
      return { overdue: false, days: daysLeft, text: daysLeft === 0 ? '今日到期' : `${daysLeft} 天后到期` }
    }
    return null
  }

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">借调过程</h1>
          <p className="text-gray-500 text-sm mt-1">追踪素材借调全流程，查看当前在谁手里、卡在哪个环节</p>
        </div>
        <button
          onClick={() => navigate('/borrow/apply')}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors self-start"
        >
          <Plus size={18} />
          发起借调
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {statusTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                className={cn(
                  'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                  activeTab === tab.key
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="搜索素材名称、项目名称、申请人..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="p-4 space-y-4 max-h-[calc(100vh-340px)] overflow-y-auto">
          {loading ? (
            <div className="py-16 text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
              <p className="mt-2 text-gray-500">加载中...</p>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="py-16 text-center text-gray-500">
              <FileImage className="mx-auto h-12 w-12 text-gray-300 mb-3" />
              <p>暂无借调记录</p>
            </div>
          ) : (
            filteredList.map((item) => {
              const duration = getBorrowDuration(item)
              const overdueInfo = getOverdueInfo(item)
              const isExpanded = expandedId === item.id

              return (
                <div
                  key={item.id}
                  className={cn(
                    'border rounded-xl transition-all overflow-hidden',
                    isExpanded ? 'border-blue-200 bg-blue-50/30' : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  <div
                    className="p-4 cursor-pointer"
                    onClick={() => toggleExpand(item.id)}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 flex items-center justify-center">
                          {item.materialThumbnail ? (
                            <img
                              src={item.materialThumbnail}
                              alt={item.materialTitle}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FileImage className="h-8 w-8 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-2 flex-wrap">
                            <h3 className="font-semibold text-gray-900 truncate">
                              {item.materialTitle}
                            </h3>
                            <CurrentStageBadge status={item.status} requesterName={item.requesterName} />
                            {overdueInfo && (
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-xs font-medium',
                                  overdueInfo.overdue
                                    ? 'bg-red-50 text-red-700 border-red-200'
                                    : 'bg-amber-50 text-amber-700 border-amber-200'
                                )}
                              >
                                <AlertCircle className="w-3 h-3" />
                                {overdueInfo.text}
                              </span>
                            )}
                          </div>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                            <span className="inline-flex items-center gap-1">
                              <User className="w-3.5 h-3.5" />
                              {item.requesterName}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="w-3.5 h-3.5" />
                              {item.projectName}
                            </span>
                            {duration && (
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                已借调 {duration}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5" />
                              {formatDate(item.expectedReturnDate, 'YYYY-MM-DD')} 到期
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 lg:flex-shrink-0">
                        {canApprove && item.status === 'pending' && (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleApprove(item.id, true)
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                            >
                              <Check size={16} />
                              通过
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleApprove(item.id, false)
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                            >
                              <X size={16} />
                              驳回
                            </button>
                          </>
                        )}

                        {canReturn && item.status === 'approved' && item.requesterId === user?.id && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleReturn(item.id)
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors"
                          >
                            <RotateCcw size={16} />
                            归还
                          </button>
                        )}

                        {canApprove && item.status === 'returned' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleConfirmReturn(item.id)
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                          >
                            <Check size={16} />
                            确认回收
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-gray-100 p-4 bg-gray-50/50">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">借调详情</h4>
                          <div className="space-y-2 text-sm bg-white rounded-lg p-4 border border-gray-100">
                            <div className="flex justify-between">
                              <span className="text-gray-500">项目名称</span>
                              <span className="text-gray-900 font-medium">{item.projectName}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500">申请人</span>
                              <span className="text-gray-900 font-medium">{item.requesterName}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500">申请时间</span>
                              <span className="text-gray-900 font-medium">
                                {formatDate(item.createdAt, 'YYYY-MM-DD HH:mm')}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500">预计归还</span>
                              <span className="text-gray-900 font-medium">
                                {formatDate(item.expectedReturnDate, 'YYYY-MM-DD')}
                              </span>
                            </div>
                            {item.actualReturnDate && (
                              <div className="flex justify-between">
                                <span className="text-gray-500">实际归还</span>
                                <span className="text-gray-900 font-medium">
                                  {formatDate(item.actualReturnDate, 'YYYY-MM-DD HH:mm')}
                                </span>
                              </div>
                            )}
                            <div className="pt-2 border-t border-gray-100">
                              <span className="text-gray-500 block mb-1">用途说明</span>
                              <span className="text-gray-700">{item.purpose}</span>
                            </div>
                            {item.approvalComment && (
                              <div className="pt-2 border-t border-gray-100">
                                <span className="text-gray-500 block mb-1">审批意见</span>
                                <span className="text-gray-700">{item.approvalComment}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">流程追踪</h4>
                          <div className="bg-white rounded-lg p-4 border border-gray-100">
                            <BorrowProcessTimeline borrow={item} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        {totalPages > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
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
