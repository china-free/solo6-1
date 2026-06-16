import { useState, useCallback } from 'react'
import { api } from '@/utils/request'
import type { BorrowRequest, BorrowCreateInput, BorrowApproveInput, PaginatedResponse } from '@/types'

interface BorrowListParams {
  page?: number
  pageSize?: number
  status?: string
  materialId?: string
  requesterId?: string
}

export function useBorrow() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getBorrowList = useCallback(
    async (params: BorrowListParams = {}): Promise<PaginatedResponse<BorrowRequest>> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.get<PaginatedResponse<BorrowRequest>>('/borrow', params as Record<string, string | number | boolean | undefined>)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '获取借调列表失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const getBorrowDetail = useCallback(async (id: string): Promise<BorrowRequest> => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.get<BorrowRequest>(`/borrow/${id}`)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : '获取借调详情失败'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const createBorrow = useCallback(
    async (input: BorrowCreateInput): Promise<BorrowRequest> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.post<BorrowRequest>('/borrow', input)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '创建借调申请失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const approveBorrow = useCallback(
    async (id: string, input: BorrowApproveInput): Promise<BorrowRequest> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.post<BorrowRequest>(`/borrow/${id}/approve`, input)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '审批失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const returnBorrow = useCallback(async (id: string): Promise<BorrowRequest> => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.post<BorrowRequest>(`/borrow/${id}/return`)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : '归还失败'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const confirmReturn = useCallback(async (id: string): Promise<BorrowRequest> => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.post<BorrowRequest>(`/borrow/${id}/confirm`)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : '确认归还失败'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteBorrow = useCallback(async (id: string): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      await api.delete(`/borrow/${id}`)
    } catch (err) {
      const message = err instanceof Error ? err.message : '删除失败'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    getBorrowList,
    getBorrowDetail,
    createBorrow,
    approveBorrow,
    returnBorrow,
    confirmReturn,
    deleteBorrow,
  }
}
