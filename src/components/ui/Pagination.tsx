import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PaginationProps {
  current: number
  pageSize: number
  total: number
  onChange: (page: number) => void
  className?: string
}

export default function Pagination({
  current,
  pageSize,
  total,
  onChange,
  className,
}: PaginationProps) {
  const totalPages = Math.ceil(total / pageSize)
  const startItem = total === 0 ? 0 : (current - 1) * pageSize + 1
  const endItem = Math.min(current * pageSize, total)

  const getPageNumbers = () => {
    const pages: (number | '...')[] = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else if (current <= 3) {
      for (let i = 1; i <= 4; i++) {
        pages.push(i)
      }
      pages.push('...')
      pages.push(totalPages)
    } else if (current >= totalPages - 2) {
      pages.push(1)
      pages.push('...')
      for (let i = totalPages - 3; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      pages.push(1)
      pages.push('...')
      for (let i = current - 1; i <= current + 1; i++) {
        pages.push(i)
      }
      pages.push('...')
      pages.push(totalPages)
    }

    return pages
  }

  if (totalPages === 0) return null

  return (
    <div className={cn('flex items-center justify-between', className)}>
      <div className="text-sm text-neutral-500">
        共 <span className="font-medium text-neutral-700">{total}</span> 条，
        显示 <span className="font-medium text-neutral-700">{startItem}</span> -{' '}
        <span className="font-medium text-neutral-700">{endItem}</span> 条
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(current - 1)}
          disabled={current <= 1}
          className={cn(
            'p-2 rounded-lg text-neutral-500 transition-colors',
            current <= 1
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-neutral-100 hover:text-neutral-700'
          )}
        >
          <ChevronLeft size={18} />
        </button>

        {getPageNumbers().map((page, index) => (
          <button
            key={index}
            onClick={() => typeof page === 'number' && onChange(page)}
            disabled={page === '...' || page === current}
            className={cn(
              'min-w-[36px] h-9 px-2 text-sm rounded-lg transition-colors',
              page === current
                ? 'bg-primary-600 text-white font-medium'
                : page === '...'
                ? 'text-neutral-400 cursor-default'
                : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
            )}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => onChange(current + 1)}
          disabled={current >= totalPages}
          className={cn(
            'p-2 rounded-lg text-neutral-500 transition-colors',
            current >= totalPages
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-neutral-100 hover:text-neutral-700'
          )}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
