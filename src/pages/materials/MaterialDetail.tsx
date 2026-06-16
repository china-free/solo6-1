import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Edit2,
  Trash2,
  FileText,
  ShieldCheck,
  ClipboardList,
  Video,
  Music,
  Image,
  Package,
  Tag,
  Calendar,
  HardDrive,
  Clock,
  Monitor,
  AlertTriangle,
  RefreshCw,
  FileEdit,
  User,
  CalendarDays,
  AlertCircle,
} from 'lucide-react'
import { useMaterialDetail, useMaterials } from '@/hooks/useMaterials'
import { useAuthStore } from '@/store'
import { api } from '@/utils/request'
import { formatDate, formatFileSize, calcDurationDays, formatDurationDays, calcDaysRemaining } from '@/utils/format'
import { cn } from '@/lib/utils'
import { BorrowProcessTimeline, CurrentStageBadge } from '@/components/ui/BorrowProcessTimeline'
import type { Material, BorrowRequest, Authorization, PaginatedResponse } from '../../types'

type TabType = 'info' | 'authorizations' | 'borrows'

const statusBadgeMap: Record<Material['status'], { label: string; className: string }> = {
  available: { label: '可用', className: 'bg-green-100 text-green-700' },
  borrowed: { label: '借出中', className: 'bg-amber-100 text-amber-700' },
  authorized: { label: '已授权', className: 'bg-blue-100 text-blue-700' },
  archived: { label: '已归档', className: 'bg-gray-100 text-gray-600' },
}

const typeIconMap: Record<Material['type'], { icon: React.ReactNode; color: string }> = {
  video: { icon: <Video className="w-8 h-8" />, color: 'text-purple-500 bg-purple-50' },
  audio: { icon: <Music className="w-8 h-8" />, color: 'text-pink-500 bg-pink-50' },
  image: { icon: <Image className="w-8 h-8" />, color: 'text-blue-500 bg-blue-50' },
  document: { icon: <FileText className="w-8 h-8" />, color: 'text-orange-500 bg-orange-50' },
  other: { icon: <Package className="w-8 h-8" />, color: 'text-gray-500 bg-gray-50' },
}

const borrowStatusMap: Record<BorrowRequest['status'], { label: string; className: string }> = {
  pending: { label: '待审批', className: 'bg-amber-100 text-amber-700' },
  approved: { label: '已批准', className: 'bg-green-100 text-green-700' },
  rejected: { label: '已拒绝', className: 'bg-red-100 text-red-700' },
  returned: { label: '已归还', className: 'bg-blue-100 text-blue-700' },
  confirmed: { label: '已确认', className: 'bg-gray-100 text-gray-700' },
}

const authStatusMap: Record<Authorization['status'], { label: string; className: string }> = {
  active: { label: '有效', className: 'bg-green-100 text-green-700' },
  expired: { label: '已过期', className: 'bg-gray-100 text-gray-600' },
  revoked: { label: '已撤销', className: 'bg-red-100 text-red-700' },
  pending_renewal: { label: '待续期', className: 'bg-amber-100 text-amber-700' },
}

export default function MaterialDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { material, loading, error, fetchDetail } = useMaterialDetail(id)
  const { remove } = useMaterials()
  const { hasRole, user } = useAuthStore()

  const [activeTab, setActiveTab] = useState<TabType>('info')
  const [borrows, setBorrows] = useState<BorrowRequest[]>([])
  const [authorizations, setAuthorizations] = useState<Authorization[]>([])
  const [recordsLoading, setRecordsLoading] = useState(false)

  const isAdmin = hasRole('admin')
  const isAdminOrProducer = hasRole(['admin', 'producer'])
  const isPartner = hasRole('partner')

  useEffect(() => {
    if (id) {
      fetchDetail()
    }
  }, [id, fetchDetail])

  useEffect(() => {
    if (activeTab === 'borrows' && id) {
      loadBorrowRecords()
    }
    if (activeTab === 'authorizations' && id) {
      loadAuthorizationRecords()
    }
  }, [activeTab, id])

  const loadBorrowRecords = async () => {
    setRecordsLoading(true)
    try {
      const result = await api.get<PaginatedResponse<BorrowRequest>>('/borrow', {
        materialId: id,
        pageSize: 20,
      })
      setBorrows(result.items)
    } catch (err) {
      console.error('获取借调记录失败:', err)
    } finally {
      setRecordsLoading(false)
    }
  }

  const loadAuthorizationRecords = async () => {
    setRecordsLoading(true)
    try {
      const result = await api.get<PaginatedResponse<Authorization>>('/authorizations', {
        materialId: id,
        pageSize: 20,
      })
      setAuthorizations(result.items)
    } catch (err) {
      console.error('获取授权记录失败:', err)
    } finally {
      setRecordsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!material) return
    if (window.confirm(`确定要删除素材「${material.title}」吗？`)) {
      try {
        await remove(material.id)
        navigate('/materials')
      } catch {
        // Error is handled in the hook
      }
    }
  }

  const handleApplyBorrow = () => {
    navigate(`/borrow/apply?materialId=${id}`)
  }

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

  if (error || !material) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-2" />
          <p className="text-gray-700 mb-4">{error || '素材不存在'}</p>
          <button
            onClick={() => navigate('/materials')}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            返回列表
          </button>
        </div>
      </div>
    )
  }

  const typeInfo = typeIconMap[material.type]
  const statusInfo = statusBadgeMap[material.status]

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: 'info', label: '基本信息', icon: <FileEdit className="w-4 h-4" /> },
    { key: 'authorizations', label: '授权记录', icon: <ShieldCheck className="w-4 h-4" /> },
    { key: 'borrows', label: '借调记录', icon: <ClipboardList className="w-4 h-4" /> },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/materials')}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">素材详情</h1>
            <p className="text-gray-500 text-sm mt-0.5">查看和管理素材信息</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isPartner && material.status === 'available' && (
            <button
              onClick={handleApplyBorrow}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <ClipboardList className="w-4 h-4" />
              申请借调
            </button>
          )}
          {isAdminOrProducer && (
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              <Edit2 className="w-4 h-4" />
              编辑
            </button>
          )}
          {isAdmin && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              删除
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="aspect-video bg-gray-100 rounded-xl flex items-center justify-center mb-4">
              <div className={cn('p-6 rounded-2xl', typeInfo.color)}>
                {typeInfo.icon}
              </div>
            </div>

            <h2 className="text-xl font-semibold text-gray-900 mb-2">{material.title}</h2>
            
            <div className="flex items-center gap-2 mb-4">
              <span className={cn('px-2.5 py-1 text-xs font-medium rounded-full', statusInfo.className)}>
                {statusInfo.label}
              </span>
              <span className="text-sm text-gray-500">{material.format}</span>
            </div>

            <p className="text-gray-600 text-sm mb-4">{material.description}</p>

            {borrows.length > 0 && borrows.some(b => ['pending', 'approved', 'returned'].includes(b.status)) && (() => {
              const activeBorrow = borrows.find(b => ['pending', 'approved', 'returned'].includes(b.status))
              if (!activeBorrow) return null
              const isInUse = activeBorrow.status === 'approved'
              const duration = isInUse && activeBorrow.approvedAt
                ? formatDurationDays(calcDurationDays(activeBorrow.approvedAt))
                : null
              const daysLeft = isInUse ? calcDaysRemaining(activeBorrow.expectedReturnDate) : null
              return (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-blue-700">当前借调状态</span>
                    <CurrentStageBadge status={activeBorrow.status} requesterName={activeBorrow.requesterName} />
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <User className="w-3.5 h-3.5" />
                      <span>借用人: {activeBorrow.requesterName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span>项目: {activeBorrow.projectName}</span>
                    </div>
                    {duration && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-3.5 h-3.5" />
                        <span>已借用: {duration}</span>
                      </div>
                    )}
                    {daysLeft !== null && (
                      <div className={cn(
                        'flex items-center gap-2',
                        daysLeft < 0 ? 'text-red-600' : daysLeft <= 3 ? 'text-amber-600' : 'text-gray-600'
                      )}>
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>
                          {daysLeft < 0
                            ? `已逾期 ${Math.abs(daysLeft)} 天`
                            : daysLeft === 0
                              ? '今日到期'
                              : `预计 ${daysLeft} 天后归还`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })()}

            {material.tags.length > 0 && (
              <div>
                <div className="flex items-center gap-1 text-sm text-gray-500 mb-2">
                  <Tag className="w-4 h-4" />
                  标签
                </div>
                <div className="flex flex-wrap gap-2">
                  {material.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 text-sm bg-gray-100 text-gray-600 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">快速信息</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 flex items-center gap-2">
                  <HardDrive className="w-4 h-4" />
                  文件大小
                </span>
                <span className="text-gray-900 font-medium">
                  {formatFileSize(material.fileSize)}
                </span>
              </div>
              {material.duration && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    时长
                  </span>
                  <span className="text-gray-900 font-medium">{material.duration}</span>
                </div>
              )}
              {material.resolution && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-2">
                    <Monitor className="w-4 h-4" />
                    分辨率
                  </span>
                  <span className="text-gray-900 font-medium">{material.resolution}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  创建时间
                </span>
                <span className="text-gray-900 font-medium">
                  {formatDate(material.createdAt, 'YYYY-MM-DD')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="border-b border-gray-100">
              <div className="flex">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      'flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors',
                      activeTab === tab.key
                        ? 'text-blue-600 border-blue-500'
                        : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6">
              {activeTab === 'info' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-500 mb-1">素材标题</p>
                        <p className="font-medium text-gray-900">{material.title}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-500 mb-1">素材类型</p>
                        <p className="font-medium text-gray-900">
                          {material.type === 'video' && '视频'}
                          {material.type === 'audio' && '音频'}
                          {material.type === 'image' && '图片'}
                          {material.type === 'document' && '文档'}
                          {material.type === 'other' && '其他'}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-500 mb-1">文件格式</p>
                        <p className="font-medium text-gray-900">{material.format}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-500 mb-1">文件大小</p>
                        <p className="font-medium text-gray-900">
                          {formatFileSize(material.fileSize)}
                        </p>
                      </div>
                      {material.duration && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-sm text-gray-500 mb-1">时长</p>
                          <p className="font-medium text-gray-900">{material.duration}</p>
                        </div>
                      )}
                      {material.resolution && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-sm text-gray-500 mb-1">分辨率</p>
                          <p className="font-medium text-gray-900">{material.resolution}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">素材描述</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-gray-600">{material.description}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">使用限制</h3>
                    <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                        <p className="text-amber-800">{material.usageRestriction}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">时间信息</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-500 mb-1">创建时间</p>
                        <p className="font-medium text-gray-900">
                          {formatDate(material.createdAt, 'YYYY-MM-DD HH:mm:ss')}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-500 mb-1">更新时间</p>
                        <p className="font-medium text-gray-900">
                          {formatDate(material.updatedAt, 'YYYY-MM-DD HH:mm:ss')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'authorizations' && (
                <div>
                  {recordsLoading ? (
                    <div className="text-center py-12 text-gray-400">
                      <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
                      加载中...
                    </div>
                  ) : authorizations.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <ShieldCheck className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>暂无授权记录</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {authorizations.map((auth) => {
                        const authStatus = authStatusMap[auth.status]
                        return (
                          <div
                            key={auth.id}
                            className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h4 className="font-medium text-gray-900">
                                  {auth.partnerName}
                                </h4>
                                <p className="text-sm text-gray-500 mt-1">
                                  授权范围: {auth.scope}
                                </p>
                              </div>
                              <span
                                className={cn(
                                  'px-2.5 py-1 text-xs font-medium rounded-full',
                                  authStatus.className
                                )}
                              >
                                {authStatus.label}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              <div>
                                <span className="text-gray-500">开始日期</span>
                                <p className="font-medium text-gray-900 mt-0.5">
                                  {formatDate(auth.startDate, 'YYYY-MM-DD')}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-500">结束日期</span>
                                <p className="font-medium text-gray-900 mt-0.5">
                                  {formatDate(auth.endDate, 'YYYY-MM-DD')}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-500">使用限制</span>
                                <p className="font-medium text-gray-900 mt-0.5 truncate">
                                  {auth.usageRestriction}
                                </p>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'borrows' && (
                <div>
                  {recordsLoading ? (
                    <div className="text-center py-12 text-gray-400">
                      <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2" />
                      加载中...
                    </div>
                  ) : borrows.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <ClipboardList className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>暂无借调记录</p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {borrows.map((borrow) => {
                        const duration = borrow.status === 'confirmed' && borrow.actualReturnDate && borrow.approvedAt
                          ? formatDurationDays(calcDurationDays(borrow.approvedAt, borrow.actualReturnDate))
                          : borrow.status === 'approved' && borrow.approvedAt
                            ? formatDurationDays(calcDurationDays(borrow.approvedAt))
                            : null
                        return (
                          <div
                            key={borrow.id}
                            className="border border-gray-100 rounded-xl p-5 bg-gray-50/30"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="font-semibold text-gray-900">
                                    {borrow.requesterName}
                                  </h4>
                                  <CurrentStageBadge status={borrow.status} requesterName={borrow.requesterName} />
                                </div>
                                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                                  <span className="inline-flex items-center gap-1">
                                    <CalendarDays className="w-3.5 h-3.5" />
                                    {borrow.projectName}
                                  </span>
                                  {duration && (
                                    <span className="inline-flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5" />
                                      借用时长: {duration}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                              <div className="bg-white rounded-lg p-4 border border-gray-100 space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-gray-500">用途说明</span>
                                  <span className="text-gray-700 text-right max-w-[60%]">{borrow.purpose}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-500">申请时间</span>
                                  <span className="text-gray-700">{formatDate(borrow.createdAt, 'YYYY-MM-DD HH:mm')}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-500">预计归还</span>
                                  <span className="text-gray-700">{formatDate(borrow.expectedReturnDate, 'YYYY-MM-DD')}</span>
                                </div>
                                {borrow.actualReturnDate && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-500">实际归还</span>
                                    <span className="text-gray-700">
                                      {formatDate(borrow.actualReturnDate, 'YYYY-MM-DD HH:mm')}
                                    </span>
                                  </div>
                                )}
                                {borrow.approvalComment && (
                                  <div className="pt-2 border-t border-gray-100">
                                    <span className="text-gray-500 block mb-1">审批意见</span>
                                    <span className="text-gray-700">{borrow.approvalComment}</span>
                                  </div>
                                )}
                              </div>

                              <div className="bg-white rounded-lg p-4 border border-gray-100">
                                <h5 className="text-sm font-medium text-gray-700 mb-2">流程追踪</h5>
                                <BorrowProcessTimeline borrow={borrow} compact />
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
