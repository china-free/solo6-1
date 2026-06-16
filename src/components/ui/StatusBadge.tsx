import { cn } from '@/lib/utils'

type StatusBadgeVariant = 'success' | 'warning' | 'danger' | 'neutral' | 'primary'

interface StatusBadgeProps {
  variant: StatusBadgeVariant
  children: React.ReactNode
  className?: string
}

const variantClasses: Record<StatusBadgeVariant, string> = {
  success: 'badge-success',
  warning: 'badge-warning',
  danger: 'badge-danger',
  neutral: 'badge-neutral',
  primary: 'badge-primary',
}

export default function StatusBadge({ variant, children, className }: StatusBadgeProps) {
  return (
    <span className={cn(variantClasses[variant], className)}>
      {children}
    </span>
  )
}
