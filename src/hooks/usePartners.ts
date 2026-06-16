import { useState, useCallback } from 'react'
import { api } from '@/utils/request'
import type { Partner, PartnerCreateInput, PartnerUpdateInput, PaginatedResponse } from '@/types'

interface PartnerListParams {
  page?: number
  pageSize?: number
  status?: string
  search?: string
}

export function usePartners() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getPartnerList = useCallback(
    async (params: PartnerListParams = {}): Promise<PaginatedResponse<Partner>> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.get<PaginatedResponse<Partner>>('/partners', params as Record<string, string | number | boolean | undefined>)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '获取合作方列表失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const getPartnerDetail = useCallback(async (id: string): Promise<Partner> => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.get<Partner>(`/partners/${id}`)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : '获取合作方详情失败'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const createPartner = useCallback(
    async (input: PartnerCreateInput): Promise<Partner> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.post<Partner>('/partners', input)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '创建合作方失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const updatePartner = useCallback(
    async (id: string, input: PartnerUpdateInput): Promise<Partner> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.put<Partner>(`/partners/${id}`, input)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '更新合作方失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const togglePartnerStatus = useCallback(async (id: string): Promise<Partner> => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.patch<Partner>(`/partners/${id}/toggle-status`)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : '更新合作方状态失败'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const deletePartner = useCallback(async (id: string): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      await api.delete(`/partners/${id}`)
    } catch (err) {
      const message = err instanceof Error ? err.message : '删除合作方失败'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    getPartnerList,
    getPartnerDetail,
    createPartner,
    updatePartner,
    togglePartnerStatus,
    deletePartner,
  }
}
