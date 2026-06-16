import { useState, useCallback } from 'react'
import { api } from '@/utils/request'
import type { Authorization, AuthorizationCreateInput, AuthorizationUpdateInput, PaginatedResponse } from '@/types'

interface AuthorizationListParams {
  page?: number
  pageSize?: number
  status?: string
  partnerId?: string
  materialId?: string
}

export function useAuthorizations() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getAuthorizationList = useCallback(
    async (params: AuthorizationListParams = {}): Promise<PaginatedResponse<Authorization>> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.get<PaginatedResponse<Authorization>>('/authorizations', params as Record<string, string | number | boolean | undefined>)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '获取授权列表失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const getMyAuthorizations = useCallback(
    async (params: AuthorizationListParams = {}): Promise<PaginatedResponse<Authorization>> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.get<PaginatedResponse<Authorization>>('/authorizations/mine', params as Record<string, string | number | boolean | undefined>)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '获取我的授权失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const getAuthorizationDetail = useCallback(async (id: string): Promise<Authorization> => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.get<Authorization>(`/authorizations/${id}`)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : '获取授权详情失败'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const createAuthorization = useCallback(
    async (input: AuthorizationCreateInput): Promise<Authorization> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.post<Authorization>('/authorizations', input)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '创建授权失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const updateAuthorization = useCallback(
    async (id: string, input: AuthorizationUpdateInput): Promise<Authorization> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.put<Authorization>(`/authorizations/${id}`, input)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '更新授权失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const revokeAuthorization = useCallback(async (id: string): Promise<Authorization> => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.post<Authorization>(`/authorizations/${id}/revoke`)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : '撤销授权失败'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const renewAuthorization = useCallback(
    async (id: string, endDate: string): Promise<Authorization> => {
      setLoading(true)
      setError(null)
      try {
        const data = await api.post<Authorization>(`/authorizations/${id}/renew`, { endDate })
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : '续期失败'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const deleteAuthorization = useCallback(async (id: string): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      await api.delete(`/authorizations/${id}`)
    } catch (err) {
      const message = err instanceof Error ? err.message : '删除授权失败'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    getAuthorizationList,
    getMyAuthorizations,
    getAuthorizationDetail,
    createAuthorization,
    updateAuthorization,
    revokeAuthorization,
    renewAuthorization,
    deleteAuthorization,
  }
}
