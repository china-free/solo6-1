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
} from 'lucide-react'
import { useBorrow } from '@/hooks/useBorrow'
import { useAuthStore } from '@/store'
import { formatDate } from '@/utils/format'
import type { BorrowRequest, BorrowStatus } from '@/types'

const statusTabs: { key: string; label: string; value: BorrowStatus | '' }[] = [
  { key: 'all', label: '全部', value: '' },
  { key: 'pending', label: '待审批', value: 'pending' },
  { key: 'approved', label: '已通过', value: 'approved' },
  { key: 'rejected', label: '已驳回', value: 'rejected' },
  { key: 'returned', label: '待归还', value: 'returned' },
  { key: 'confirmed', label: '已完成', value: 'confirmed' },
]

const statusConfig: Record<BorrowStatus, { label: string; className: string }> = {
  pending: { label: '待审批', className: 'bg-yellow-100 text-yellow-800' },
  approved: { label: '已通过', className: 'bg-blue-100 text-blue-800' },
  rejected: { label: '已驳回', className: 'bg-red-100 text-red-800' },
  returned: { label: '待归还', className: 'bg-orange-100 text-orange-800' },
  confirmed: { label: '已完成', className: 'bg-green-100 text-green-800' },
}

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

  const isAdmin = hasRole('admin')
  const isProducer = hasRole('producer')
  const canApprove = isAdmin || isProducer
  const canReturn = isProducer || hasRole('partner')

  const fetchList = async () => {
    try {
      const statusFilter = statusTabs.find((t) => t.key === activeTab)?.value
      const data = await getBorrowList({
        page,
        pageSize,
        status: statusFilter || undefined,
      })
      setList(data.items || [])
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

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">借调管理</h1>
        <button
          onClick={() => navigate('/borrow/apply')}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors"
        >
          <Plus size={18} />
          发起申请
        </button>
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

        <div className="p-4 border-b">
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

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  素材
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  申请人
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  项目名称
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  用途
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  申请时间
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  预计归还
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
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                    <p className="mt-2 text-gray-500">加载中...</p>
                  </td>
                </tr>
              ) : filteredList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-gray-500">
                    暂无数据
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => (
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
                      {item.requesterName}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {item.projectName}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                      {item.purpose}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(item.createdAt, 'YYYY-MM-DD')}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(item.expectedReturnDate, 'YYYY-MM-DD')}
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

                        {canApprove && item.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(item.id, true)}
                              className="text-green-600 hover:text-green-700 transition-colors"
                              title="通过"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={() => handleApprove(item.id, false)}
                              className="text-red-600 hover:text-red-700 transition-colors"
                              title="驳回"
                            >
                              <X size={16} />
                            </button>
                          </>
                        )}

                        {canReturn && item.status === 'approved' && item.requesterId === user?.id && (
                          <button
                            onClick={() => handleReturn(item.id)}
                            className="text-orange-600 hover:text-orange-700 transition-colors"
                            title="归还"
                          >
                            <RotateCcw size={16} />
                          </button>
                        )}

                        {canApprove && item.status === 'returned' && (
                          <button
                            onClick={() => handleConfirmReturn(item.id)}
                            className="text-green-600 hover:text-green-700 transition-colors"
                            title="确认归还"
                          >
                            <Check size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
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
