import { useAuthStore } from '@/store'

export interface RequestConfig extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>
  data?: unknown
  baseURL?: string
  headers?: Record<string, string>
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data: T
  error?: string
  message?: string
}

const BASE_URL = '/api'

const buildUrl = (url: string, params?: Record<string, unknown>): string => {
  let fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`

  if (params) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value))
      }
    })
    const queryString = searchParams.toString()
    if (queryString) {
      fullUrl += `?${queryString}`
    }
  }

  return fullUrl
}

const getToken = (): string | null => {
  try {
    return useAuthStore.getState().token
  } catch {
    return null
  }
}

const handleResponse = async <T>(response: Response): Promise<T> => {
  const contentType = response.headers.get('content-type')

  if (!response.ok) {
    let errorData: { message?: string } | null = null
    if (contentType?.includes('application/json')) {
      errorData = await response.json().catch(() => null)
    }

    if (response.status === 401) {
      useAuthStore.getState().logout()
    }

    const message = errorData?.message || `请求失败: ${response.status}`
    const error = new Error(message)
    ;(error as unknown as { status: number }).status = response.status
    throw error
  }

  if (contentType?.includes('application/json')) {
    const data = (await response.json()) as ApiResponse<T>
    if (data.success !== undefined && !data.success) {
      throw new Error(data.error || data.message || '请求失败')
    }
    return (data.data ?? data) as T
  }

  return (await response.text()) as unknown as T
}

export const request = async <T = unknown>(
  url: string,
  config: RequestConfig = {}
): Promise<T> => {
  const { params, data, headers: customHeaders, ...restConfig } = config

  const token = getToken()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...customHeaders,
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const fullUrl = buildUrl(url, params)

  const body = data
    ? headers['Content-Type'] === 'application/json'
      ? JSON.stringify(data)
      : (data as BodyInit)
    : undefined

  const response = await fetch(fullUrl, {
    ...restConfig,
    headers,
    body,
  })

  return handleResponse<T>(response)
}

export const api = {
  get: <T = unknown>(url: string, params?: RequestConfig['params'], config?: RequestConfig) =>
    request<T>(url, { ...config, method: 'GET', params }),

  post: <T = unknown>(url: string, data?: unknown, config?: RequestConfig) =>
    request<T>(url, { ...config, method: 'POST', data }),

  put: <T = unknown>(url: string, data?: unknown, config?: RequestConfig) =>
    request<T>(url, { ...config, method: 'PUT', data }),

  patch: <T = unknown>(url: string, data?: unknown, config?: RequestConfig) =>
    request<T>(url, { ...config, method: 'PATCH', data }),

  delete: <T = unknown>(url: string, config?: RequestConfig) =>
    request<T>(url, { ...config, method: 'DELETE' }),
}
