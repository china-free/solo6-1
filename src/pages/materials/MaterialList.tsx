import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FolderOpen,
  Search,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Eye,
  Edit2,
  Trash2,
  Video,
  Music,
  Image,
  FileText,
  Package,
} from 'lucide-react'
import { useMaterials } from '@/hooks/useMaterials'
import { useAuthStore } from '@/store'
import { formatDate, formatFileSize } from '@/utils/format'
import { cn } from '@/lib/utils'
import type { MaterialType, MaterialStatus, Material } from '../../types'

const typeOptions: { value: MaterialType | ''; label: string; icon: React.ReactNode }[] = [
  { value: '', label: '全部类型', icon: <Filter className="w-4 h-4" /> },
  { value: 'video', label: '视频', icon: <Video className="w-4 h-4" /> },
  { value: 'audio', label: '音频', icon: <Music className="w-4 h-4" /> },
  { value: 'image', label: '图片', icon: <Image className="w-4 h-4" /> },
  { value: 'document', label: '文档', icon: <FileText className="w-4 h-4" /> },
  { value: 'other', label: '其他', icon: <Package className="w-4 h-4" /> },
]

const statusOptions: { value: MaterialStatus | ''; label: string; color: string }[] = [
  { value: '', label: '全部状态', color: 'text-gray-500' },
  { value: 'available', label: '可用', color: 'text-green-600 bg-green-50' },
  { value: 'borrowed', label: '借出中', color: 'text-amber-600 bg-amber-50' },
  { value: 'authorized', label: '已授权', color: 'text-blue-600 bg-blue-50' },
  { value: 'archived', label: '已归档', color: 'text-gray-600 bg-gray-100' },
]

const statusBadgeMap: Record<MaterialStatus, { label: string; className: string }> = {
  available: { label: '可用', className: 'bg-green-100 text-green-700' },
  borrowed: { label: '借出中', className: 'bg-amber-100 text-amber-700' },
  authorized: { label: '已授权', className: 'bg-blue-100 text-blue-700' },
  archived: { label: '已归档', className: 'bg-gray-100 text-gray-600' },
}

const typeIconMap: Record<MaterialType, { icon: React.ReactNode; color: string }> = {
  video: { icon: <Video className="w-5 h-5" />, color: 'text-purple-500 bg-purple-50' },
  audio: { icon: <Music className="w-5 h-5" />, color: 'text-pink-500 bg-pink-50' },
  image: { icon: <Image className="w-5 h-5" />, color: 'text-blue-500 bg-blue-50' },
  document: { icon: <FileText className="w-5 h-5" />, color: 'text-orange-500 bg-orange-50' },
  other: { icon: <Package className="w-5 h-5" />, color: 'text-gray-500 bg-gray-50' },
}

export default function MaterialList() {
  const navigate = useNavigate()
  const { list, total, loading, fetchList, remove } = useMaterials()
  const { hasRole } = useAuthStore()

  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<MaterialType | ''>('')
  const [statusFilter, setStatusFilter] = useState<MaterialStatus | ''>('')
  const [tagFilter, setTagFilter] = useState('')
  const [allTags, setAllTags] = useState<string[]>([])
  const [showTagDropdown, setShowTagDropdown] = useState(false)
  const [actionMenu, setActionMenu] = useState<string | null>(null)

  const isAdmin = hasRole('admin')
  const isAdminOrProducer = hasRole(['admin', 'producer'])

  useEffect(() => {
    loadMaterials()
  }, [page, pageSize, typeFilter, statusFilter, search, tagFilter])

  useEffect(() => {
    const tags = new Set<string>()
    list.forEach((item) => {
      item.tags.forEach((tag) => tags.add(tag))
    })
    setAllTags(Array.from(tags))
  }, [list])

  const loadMaterials = async () => {
    try {
      await fetchList({
        page,
        pageSize,
        type: typeFilter || undefined,
        status: statusFilter || undefined,
        search: search || undefined,
      })
    } catch {
      // Error is handled in the hook
    }
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setPage(1)
  }

  const handleTypeChange = (type: MaterialType | '') => {
    setTypeFilter(type)
    setPage(1)
  }

  const handleStatusChange = (status: MaterialStatus | '') => {
    setStatusFilter(status)
    setPage(1)
  }

  const handleTagSelect = (tag: string) => {
    setTagFilter(tag === tagFilter ? '' : tag)
    setShowTagDropdown(false)
    setPage(1)
  }

  const handleDelete = async (material: Material) => {
    if (window.confirm(`确定要删除素材「${material.title}」吗？`)) {
      try {
        await remove(material.id)
        if (list.length === 1 && page > 1) {
          setPage(page - 1)
        }
      } catch {
        // Error is handled in the hook
      }
    }
  }

  const totalPages = Math.ceil(total / pageSize)

  const renderPagination = () => {
    if (totalPages <= 1) return null

    const pages: number[] = []
    const maxVisiblePages = 5
    let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2))
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1)
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i)
    }

    return (
      <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
        <div className="text-sm text-gray-500">
          共 {total} 条，第 {page} / {totalPages} 页
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className={cn(
              'p-2 rounded-lg transition-colors',
              page === 1
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          {startPage > 1 && (
            <>
              <button
                onClick={() => setPage(1)}
                className="w-9 h-9 rounded-lg text-sm hover:bg-gray-100 transition-colors"
              >
                1
              </button>
              {startPage > 2 && <span className="px-2 text-gray-400">...</span>}
            </>
          )}
          {pages.map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={cn(
                'w-9 h-9 rounded-lg text-sm transition-colors',
                p === page
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              {p}
            </button>
          ))}
          {endPage < totalPages && (
            <>
              {endPage < totalPages - 1 && (
                <span className="px-2 text-gray-400">...</span>
              )}
              <button
                onClick={() => setPage(totalPages)}
                className="w-9 h-9 rounded-lg text-sm hover:bg-gray-100 transition-colors"
              >
                {totalPages}
              </button>
            </>
          )}
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages}
            className={cn(
              'p-2 rounded-lg transition-colors',
              page === totalPages
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            <ChevronRight className="w-5 h-5" />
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
            <FolderOpen className="w-6 h-6" />
            素材管理
          </h1>
          <p className="text-gray-500 mt-1">管理所有素材资源</p>
        </div>
        {isAdminOrProducer && (
          <button
            onClick={() => navigate('/materials/new')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            新增素材
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索素材标题、描述..."
                value={search}
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">类型:</span>
              <div className="flex bg-gray-100 rounded-lg p-1">
                {typeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleTypeChange(option.value)}
                    className={cn(
                      'flex items-center gap-1 px-3 py-1.5 text-sm rounded-md transition-colors',
                      typeFilter === option.value
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    )}
                  >
                    {option.icon}
                    <span className="hidden sm:inline">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">状态:</span>
              <select
                value={statusFilter}
                onChange={(e) => handleStatusChange(e.target.value as MaterialStatus | '')}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowTagDropdown(!showTagDropdown)}
                className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors"
              >
                <Filter className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">
                  {tagFilter || '标签筛选'}
                </span>
              </button>
              {showTagDropdown && allTags.length > 0 && (
                <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => handleTagSelect(tag)}
                      className={cn(
                        'w-full px-3 py-2 text-left text-sm hover:bg-gray-50 transition-colors',
                        tagFilter === tag ? 'bg-blue-50 text-blue-600' : 'text-gray-600'
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  缩略图
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  标题
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  类型
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  格式
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  创建时间
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      加载中...
                    </div>
                  </td>
                </tr>
              ) : list.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    <FolderOpen className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>暂无素材数据</p>
                  </td>
                </tr>
              ) : (
                list.map((material) => {
                  const typeInfo = typeIconMap[material.type]
                  const statusInfo = statusBadgeMap[material.status]

                  return (
                    <tr
                      key={material.id}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/materials/${material.id}`)}
                    >
                      <td className="px-6 py-4">
                        <div className="w-16 h-12 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                          <div className={cn('p-2 rounded-lg', typeInfo.color)}>
                            {typeInfo.icon}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{material.title}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">
                          {material.description}
                        </div>
                        {material.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {material.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.5 text-xs bg-gray-100 text-gray-600 rounded"
                              >
                                {tag}
                              </span>
                            ))}
                            {material.tags.length > 3 && (
                              <span className="px-1.5 py-0.5 text-xs text-gray-400">
                                +{material.tags.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-600">
                          {typeOptions.find((t) => t.value === material.type)?.label ||
                            material.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-600">{material.format}</span>
                        <span className="text-xs text-gray-400 ml-2">
                          {formatFileSize(material.fileSize)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            'px-2.5 py-1 text-xs font-medium rounded-full',
                            statusInfo.className
                          )}
                        >
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(material.createdAt, 'YYYY-MM-DD')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="relative inline-block">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              setActionMenu(actionMenu === material.id ? null : material.id)
                            }}
                            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <MoreHorizontal className="w-5 h-5" />
                          </button>
                          {actionMenu === material.id && (
                            <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  navigate(`/materials/${material.id}`)
                                  setActionMenu(null)
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                              >
                                <Eye className="w-4 h-4" />
                                查看详情
                              </button>
                              {isAdminOrProducer && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setActionMenu(null)
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                                >
                                  <Edit2 className="w-4 h-4" />
                                  编辑
                                </button>
                              )}
                              {isAdmin && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDelete(material)
                                    setActionMenu(null)
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  删除
                                </button>
                              )}
                            </div>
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

        {renderPagination()}
      </div>
    </div>
  )
}
