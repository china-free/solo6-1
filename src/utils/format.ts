export const formatDate = (
  date: string | Date | number,
  format: string = 'YYYY-MM-DD HH:mm:ss'
): string => {
  const d = new Date(date)
  if (isNaN(d.getTime())) {
    return ''
  }

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

export const formatRelativeTime = (date: string | Date | number): string => {
  const d = new Date(date)
  if (isNaN(d.getTime())) {
    return ''
  }

  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (seconds < 60) {
    return '刚刚'
  } else if (minutes < 60) {
    return `${minutes}分钟前`
  } else if (hours < 24) {
    return `${hours}小时前`
  } else if (days < 30) {
    return `${days}天前`
  } else if (months < 12) {
    return `${months}个月前`
  } else {
    return `${years}年前`
  }
}

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  if (bytes < 0) return ''

  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

export const formatDuration = (seconds: number): string => {
  if (!seconds || seconds < 0) return '00:00'

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)

  const parts = [
    String(minutes).padStart(2, '0'),
    String(secs).padStart(2, '0'),
  ]

  if (hours > 0) {
    parts.unshift(String(hours).padStart(2, '0'))
  }

  return parts.join(':')
}

export const formatNumber = (num: number, decimals: number = 0): string => {
  if (isNaN(num)) return '0'
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export const formatPercent = (
  value: number,
  total: number,
  decimals: number = 1
): string => {
  if (total === 0) return '0%'
  const percent = (value / total) * 100
  return `${percent.toFixed(decimals)}%`
}

export const calcDurationDays = (
  startDate: string | Date | number,
  endDate?: string | Date | number
): number => {
  const start = new Date(startDate).getTime()
  const end = endDate ? new Date(endDate).getTime() : Date.now()
  if (isNaN(start) || isNaN(end)) return 0
  const diffMs = Math.max(0, end - start)
  return Math.floor(diffMs / (1000 * 60 * 60 * 24))
}

export const formatDurationDays = (days: number): string => {
  if (days <= 0) return '不到1天'
  if (days < 30) return `${days}天`
  const months = Math.floor(days / 30)
  const remainingDays = days % 30
  if (months < 12) {
    return remainingDays > 0 ? `${months}个月${remainingDays}天` : `${months}个月`
  }
  const years = Math.floor(months / 12)
  const remainingMonths = months % 12
  return remainingMonths > 0 ? `${years}年${remainingMonths}个月` : `${years}年`
}

export const calcDaysRemaining = (targetDate: string | Date | number): number => {
  const target = new Date(targetDate).getTime()
  if (isNaN(target)) return 0
  const diffMs = target - Date.now()
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24))
}
