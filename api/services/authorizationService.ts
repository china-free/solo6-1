import { mockAuthorizations } from '../data/mockData.js'
import type {
  Authorization,
  AuthorizationCreateInput,
  AuthorizationUpdateInput,
  PaginatedResponse,
} from '../../shared/index.js'

let authorizations = [...mockAuthorizations]
let nextId = authorizations.length + 1

const generateId = (): string => {
  return `auth-${nextId++}`
}

export const authorizationService = {
  getAll(
    page: number = 1,
    pageSize: number = 10,
    filters?: { status?: string; partnerId?: string; materialId?: string },
  ): PaginatedResponse<Authorization> {
    let filtered = [...authorizations]

    if (filters?.status) {
      filtered = filtered.filter((a) => a.status === filters.status)
    }

    if (filters?.partnerId) {
      filtered = filtered.filter((a) => a.partnerId === filters.partnerId)
    }

    if (filters?.materialId) {
      filtered = filtered.filter((a) => a.materialId === filters.materialId)
    }

    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const total = filtered.length
    const start = (page - 1) * pageSize
    const items = filtered.slice(start, start + pageSize)

    return { items, total, page, pageSize }
  },

  getById(id: string): Authorization | null {
    return authorizations.find((a) => a.id === id) || null
  },

  create(input: AuthorizationCreateInput, createdBy: string): Authorization | null {
    const now = new Date().toISOString()
    const newAuth: Authorization = {
      id: generateId(),
      materialId: input.materialId,
      materialTitle: '',
      materialThumbnail: '',
      materialType: 'other',
      partnerId: input.partnerId,
      partnerName: '',
      scope: input.scope,
      usageRestriction: input.usageRestriction,
      startDate: input.startDate,
      endDate: input.endDate,
      status: 'active',
      createdBy,
      createdAt: now,
      updatedAt: now,
    }
    authorizations.unshift(newAuth)
    return newAuth
  },

  update(id: string, input: AuthorizationUpdateInput): Authorization | null {
    const index = authorizations.findIndex((a) => a.id === id)
    if (index === -1) return null

    authorizations[index] = {
      ...authorizations[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    return authorizations[index]
  },

  revoke(id: string): Authorization | null {
    return this.update(id, { status: 'revoked' })
  },

  renew(id: string, endDate: string): Authorization | null {
    const index = authorizations.findIndex((a) => a.id === id)
    if (index === -1) return null

    const now = new Date().toISOString()
    authorizations[index] = {
      ...authorizations[index],
      endDate,
      status: 'active',
      updatedAt: now,
    }
    return authorizations[index]
  },

  delete(id: string): boolean {
    const index = authorizations.findIndex((a) => a.id === id)
    if (index === -1) return false
    authorizations.splice(index, 1)
    return true
  },

  getActiveCount(): number {
    return authorizations.filter((a) => a.status === 'active').length
  },

  getExpiringCount(days: number = 30): number {
    const now = new Date()
    const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
    return authorizations.filter((a) => {
      const endDate = new Date(a.endDate)
      return a.status === 'active' && endDate >= now && endDate <= future
    }).length
  },
}
