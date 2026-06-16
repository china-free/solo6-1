import { CheckCircle2, Clock, UserCheck, Package, RotateCcw, Circle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utils/format'
import type { BorrowRequest, BorrowStatus } from '@/types'

interface ProcessStep {
  key: BorrowStatus | 'requested'
  label: string
  description: string
  icon: React.ReactNode
  date?: string
  person?: string
}

const stepBaseClass = 'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0'

function getProcessSteps(borrow: BorrowRequest): ProcessStep[] {
  const steps: ProcessStep[] = [
    {
      key: 'requested',
      label: '发起申请',
      description: `${borrow.requesterName} 提交借调申请`,
      icon: <Clock className="w-5 h-5" />,
      date: borrow.createdAt,
      person: borrow.requesterName,
    },
  ]

  if (borrow.status === 'pending') {
    steps.push({
      key: 'pending',
      label: '待审批',
      description: '等待管理员或制片审批',
      icon: <Circle className="w-5 h-5" />,
    })
    return steps
  }

  if (borrow.status === 'rejected') {
    steps.push({
      key: 'rejected',
      label: '已驳回',
      description: borrow.approvalComment || '申请未通过',
      icon: <XCircle className="w-5 h-5" />,
      date: borrow.approvedAt,
      person: borrow.approverName,
    })
    return steps
  }

  steps.push({
    key: 'approved',
    label: '审批通过',
    description: borrow.approvalComment ? `审批意见：${borrow.approvalComment}` : '已批准借调',
    icon: <UserCheck className="w-5 h-5" />,
    date: borrow.approvedAt,
    person: borrow.approverName,
  })

  if (borrow.status === 'approved') {
    steps.push({
      key: 'approved',
      label: '使用中',
      description: `素材正在 ${borrow.requesterName} 手中使用`,
      icon: <Package className="w-5 h-5" />,
    })
    return steps
  }

  if (borrow.status === 'returned') {
    steps.push({
      key: 'returned',
      label: '已归还',
      description: `${borrow.requesterName} 已归还素材`,
      icon: <RotateCcw className="w-5 h-5" />,
      date: borrow.actualReturnDate,
      person: borrow.requesterName,
    })
    steps.push({
      key: 'returned',
      label: '待确认回收',
      description: '等待管理员确认回收',
      icon: <Circle className="w-5 h-5" />,
    })
    return steps
  }

  if (borrow.status === 'confirmed') {
    steps.push({
      key: 'returned',
      label: '已归还',
      description: `${borrow.requesterName} 已归还素材`,
      icon: <RotateCcw className="w-5 h-5" />,
      date: borrow.actualReturnDate,
      person: borrow.requesterName,
    })
    steps.push({
      key: 'confirmed',
      label: '已确认回收',
      description: '素材已安全回收，流程完成',
      icon: <CheckCircle2 className="w-5 h-5" />,
    })
    return steps
  }

  return steps
}

const getStepStyle = (index: number, total: number, status: BorrowStatus) => {
  let isCompleted = false
  let isCurrent = false

  if (status === 'rejected') {
    isCompleted = index === 0
    isCurrent = index === 1
  } else if (status === 'pending') {
    isCompleted = index === 0
    isCurrent = index === 1
  } else if (status === 'approved') {
    isCompleted = index <= 1
    isCurrent = index === 2
  } else if (status === 'returned') {
    isCompleted = index <= 2
    isCurrent = index === total - 1
  } else if (status === 'confirmed') {
    isCompleted = true
    isCurrent = index === total - 1
  }

  return { isCompleted, isCurrent }
}

interface BorrowProcessTimelineProps {
  borrow: BorrowRequest
  compact?: boolean
}

export function BorrowProcessTimeline({ borrow, compact = false }: BorrowProcessTimelineProps) {
  const steps = getProcessSteps(borrow)

  return (
    <div className={cn('relative', compact ? 'py-1' : 'py-2')}>
      <div className="space-y-0">
        {steps.map((step, index) => {
          const { isCompleted, isCurrent } = getStepStyle(index, steps.length, borrow.status)
          const isLast = index === steps.length - 1

          const iconBg = isCompleted
            ? 'bg-green-100 text-green-600'
            : isCurrent
              ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-200'
              : 'bg-gray-100 text-gray-400'

          const lineColor = isCompleted ? 'bg-green-300' : 'bg-gray-200'

          return (
            <div key={index} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className={cn(stepBaseClass, iconBg)}>{step.icon}</div>
                {!isLast && (
                  <div className={cn('w-0.5 flex-1 min-h-[24px]', lineColor)} />
                )}
              </div>

              <div className={cn('flex-1 pb-4', isLast && 'pb-0')}>
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={cn(
                      'text-sm font-medium',
                      isCompleted
                        ? 'text-gray-900'
                        : isCurrent
                          ? 'text-blue-700'
                          : 'text-gray-500'
                    )}
                  >
                    {step.label}
                  </span>
                  {isCurrent && (
                    <span className="px-2 py-0.5 text-xs font-medium bg-blue-50 text-blue-600 rounded-full">
                      当前环节
                    </span>
                  )}
                  {step.person && (
                    <span className="text-xs text-gray-500">· {step.person}</span>
                  )}
                  {step.date && (
                    <span className="text-xs text-gray-400">
                      {formatDate(step.date, 'YYYY-MM-DD HH:mm')}
                    </span>
                  )}
                </div>
                {!compact && (
                  <p className="text-xs text-gray-500 mt-0.5">{step.description}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

interface CurrentStageBadgeProps {
  status: BorrowStatus
  requesterName: string
  className?: string
}

export function CurrentStageBadge({ status, requesterName, className }: CurrentStageBadgeProps) {
  const stages: Record<BorrowStatus, { label: string; inHandsOf: string; color: string }> = {
    pending: { label: '待审批', inHandsOf: '管理员/制片', color: 'bg-amber-50 text-amber-700 border-amber-200' },
    approved: { label: '使用中', inHandsOf: requesterName, color: 'bg-blue-50 text-blue-700 border-blue-200' },
    rejected: { label: '已驳回', inHandsOf: '—', color: 'bg-red-50 text-red-700 border-red-200' },
    returned: { label: '待确认回收', inHandsOf: '管理员/制片', color: 'bg-orange-50 text-orange-700 border-orange-200' },
    confirmed: { label: '已完成', inHandsOf: '已入库', color: 'bg-green-50 text-green-700 border-green-200' },
  }

  const stage = stages[status]

  return (
    <div className={cn('inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-xs', stage.color, className)}>
      <span className="font-medium">{stage.label}</span>
      <span className="opacity-70">· 在{stage.inHandsOf}处</span>
    </div>
  )
}
