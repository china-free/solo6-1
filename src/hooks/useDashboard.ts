import { useState, useEffect, useCallback } from 'react'
import { api } from '@/utils/request'
import type { DashboardStats, BorrowRequest, Authorization, PaginatedResponse } from '../types'

export interface DashboardData {
  stats: DashboardStats | null
  pendingRequests: BorrowRequest[]
  activeBorrows: BorrowRequest[]
  expiringItems: Array<{
    id: string
    type: 'borrow' | 'authorization'
    title: string
    date: string
    partnerName?: string
    requesterName?: string
  }>
  recentActivities: Array<{
    id: string
    type: string
    title: string
    description: string
    time: string
  }>
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData>({
    stats: null,
    pendingRequests: [],
    activeBorrows: [],
    expiringItems: [],
    recentActivities: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      const stats = await api.get<DashboardStats>('/dashboard/stats')
      return stats
    } catch (err) {
      console.error('获取统计数据失败:', err)
      return null
    }
  }, [])

  const fetchPendingRequests = useCallback(async () => {
    try {
      const result = await api.get<PaginatedResponse<BorrowRequest>>('/borrow', {
        status: 'pending',
        pageSize: 5,
      })
      return result.items
    } catch (err) {
      console.error('获取待审批申请失败:', err)
      return []
    }
  }, [])

  const fetchExpiringAuthorizations = useCallback(async () => {
    try {
      const result = await api.get<PaginatedResponse<Authorization>>('/authorizations', {
        status: 'active',
        pageSize: 10,
      })
      
      const now = new Date()
      const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      
      return result.items.filter((auth) => {
        const endDate = new Date(auth.endDate)
        return endDate <= sevenDaysLater && endDate >= now
      })
    } catch (err) {
      console.error('获取即将到期授权失败:', err)
      return []
    }
  }, [])

  const fetchBorrowsForReturn = useCallback(async () => {
    try {
      const result = await api.get<PaginatedResponse<BorrowRequest>>('/borrow', {
        status: 'approved',
        pageSize: 10,
      })
      
      const now = new Date()
      const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      
      return result.items.filter((borrow) => {
        const returnDate = new Date(borrow.expectedReturnDate)
        return returnDate <= sevenDaysLater && returnDate >= now
      })
    } catch (err) {
      console.error('获取即将到期借调失败:', err)
      return []
    }
  }, [])

  const fetchActiveBorrows = useCallback(async () => {
    try {
      const result = await api.get<PaginatedResponse<BorrowRequest>>('/borrow', {
        status: 'approved',
        pageSize: 10,
      })
      return result.items
    } catch (err) {
      console.error('获取在借素材失败:', err)
      return []
    }
  }, [])

  const fetchRecentActivities = useCallback(async () => {
    try {
      const [borrowsResult, authsResult] = await Promise.all([
        api.get<PaginatedResponse<BorrowRequest>>('/borrow', { pageSize: 5 }),
        api.get<PaginatedResponse<Authorization>>('/authorizations', { pageSize: 5 }),
      ])

      const activities: DashboardData['recentActivities'] = []

      borrowsResult.items.forEach((borrow) => {
        let type = 'borrow'
        let description = `${borrow.requesterName} 申请借调`
        if (borrow.status === 'approved') {
          description = `${borrow.approverName} 批准了借调申请`
        } else if (borrow.status === 'rejected') {
          description = `${borrow.approverName} 拒绝了借调申请`
        } else if (borrow.status === 'returned') {
          description = `${borrow.requesterName} 归还了素材`
        } else if (borrow.status === 'confirmed') {
          description = '归还已确认'
        }
        activities.push({
          id: `borrow-${borrow.id}`,
          type,
          title: borrow.materialTitle,
          description,
          time: borrow.updatedAt,
        })
      })

      authsResult.items.forEach((auth) => {
        let type = 'authorization'
        let description = `授权给 ${auth.partnerName}`
        if (auth.status === 'expired') {
          description = `授权已过期`
        } else if (auth.status === 'revoked') {
          description = `授权已撤销`
        }
        activities.push({
          id: `auth-${auth.id}`,
          type,
          title: auth.materialTitle,
          description,
          time: auth.updatedAt,
        })
      })

      activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      return activities.slice(0, 8)
    } catch (err) {
      console.error('获取最近动态失败:', err)
      return []
    }
  }, [])

  const loadDashboardData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [stats, pendingRequests, activeBorrows, expiringAuths, expiringBorrows, recentActivities] =
        await Promise.all([
          fetchStats(),
          fetchPendingRequests(),
          fetchActiveBorrows(),
          fetchExpiringAuthorizations(),
          fetchBorrowsForReturn(),
          fetchRecentActivities(),
        ])

      const expiringItems: DashboardData['expiringItems'] = [
        ...expiringAuths.map((auth) => ({
          id: `auth-${auth.id}`,
          type: 'authorization' as const,
          title: auth.materialTitle,
          date: auth.endDate,
          partnerName: auth.partnerName,
        })),
        ...expiringBorrows.map((borrow) => ({
          id: `borrow-${borrow.id}`,
          type: 'borrow' as const,
          title: borrow.materialTitle,
          date: borrow.expectedReturnDate,
          requesterName: borrow.requesterName,
        })),
      ]

      expiringItems.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

      setData({
        stats,
        pendingRequests,
        activeBorrows,
        expiringItems,
        recentActivities,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载数据失败')
    } finally {
      setLoading(false)
    }
  }, [fetchStats, fetchPendingRequests, fetchExpiringAuthorizations, fetchBorrowsForReturn, fetchRecentActivities])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  return {
    data,
    loading,
    error,
    refresh: loadDashboardData,
  }
}
