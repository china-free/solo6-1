import { useState, useCallback } from 'react'
import { api } from '@/utils/request'
import type { Material, MaterialCreateInput, MaterialUpdateInput, PaginatedResponse } from '../types'

export interface MaterialListParams {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  search?: string
  tag?: string
}

export function useMaterials() {
  const [list, setList] = useState<Material[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchList = useCallback(async (params: MaterialListParams = {}) => {
    setLoading(true)
    setError(null)
    try {
      const result = await api.get<PaginatedResponse<Material>>('/materials', params as Record<string, string | number | boolean | undefined>)
      setList(result.items)
      setTotal(result.total)
      return result
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取素材列表失败')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getById = useCallback(async (id: string) => {
    setLoading(true)
    setError(null)
    try {
      const material = await api.get<Material>(`/materials/${id}`)
      return material
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取素材详情失败')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const create = useCallback(async (data: MaterialCreateInput) => {
    setLoading(true)
    setError(null)
    try {
      const material = await api.post<Material>('/materials', data)
      return material
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建素材失败')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const update = useCallback(async (id: string, data: MaterialUpdateInput) => {
    setLoading(true)
    setError(null)
    try {
      const material = await api.put<Material>(`/materials/${id}`, data)
      setList((prev) =>
        prev.map((item) => (item.id === id ? material : item))
      )
      return material
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新素材失败')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const remove = useCallback(async (id: string) => {
    setLoading(true)
    setError(null)
    try {
      await api.delete(`/materials/${id}`)
      setList((prev) => prev.filter((item) => item.id !== id))
      setTotal((prev) => prev - 1)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除素材失败')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const updateStatus = useCallback(async (id: string, status: Material['status']) => {
    setLoading(true)
    setError(null)
    try {
      const material = await api.patch<Material>(`/materials/${id}/status`, { status })
      setList((prev) =>
        prev.map((item) => (item.id === id ? material : item))
      )
      return material
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新素材状态失败')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    list,
    total,
    loading,
    error,
    fetchList,
    getById,
    create,
    update,
    remove,
    updateStatus,
  }
}

export function useMaterialDetail(id: string | undefined) {
  const [material, setMaterial] = useState<Material | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchDetail = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      const data = await api.get<Material>(`/materials/${id}`)
      setMaterial(data)
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取素材详情失败')
      throw err
    } finally {
      setLoading(false)
    }
  }, [id])

  const refresh = useCallback(() => {
    return fetchDetail()
  }, [fetchDetail])

  return {
    material,
    loading,
    error,
    fetchDetail,
    refresh,
  }
}
