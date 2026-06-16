import { mockPartners } from '../data/mockData.js'
import type { Partner, PartnerCreateInput, PartnerUpdateInput, PaginatedResponse } from '../../shared/index.js'

let partners = [...mockPartners]
let nextId = partners.length + 1

const generateId = (): string => {
  return `partner-${nextId++}`
}

export const partnerService = {
  getAll(
    page: number = 1,
    pageSize: number = 10,
    filters?: { status?: string; search?: string },
  ): PaginatedResponse<Partner> {
    let filtered = [...partners]

    if (filters?.status) {
      filtered = filtered.filter((p) => p.status === filters.status)
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchLower) ||
          p.company.toLowerCase().includes(searchLower) ||
          p.contactPerson.toLowerCase().includes(searchLower),
      )
    }

    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const total = filtered.length
    const start = (page - 1) * pageSize
    const items = filtered.slice(start, start + pageSize)

    return { items, total, page, pageSize }
  },

  getById(id: string): Partner | null {
    return partners.find((p) => p.id === id) || null
  },

  create(input: PartnerCreateInput): Partner {
    const now = new Date().toISOString()
    const newPartner: Partner = {
      id: generateId(),
      ...input,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    }
    partners.unshift(newPartner)
    return newPartner
  },

  update(id: string, input: PartnerUpdateInput): Partner | null {
    const index = partners.findIndex((p) => p.id === id)
    if (index === -1) return null

    partners[index] = {
      ...partners[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    return partners[index]
  },

  delete(id: string): boolean {
    const index = partners.findIndex((p) => p.id === id)
    if (index === -1) return false
    partners.splice(index, 1)
    return true
  },

  toggleStatus(id: string): Partner | null {
    const partner = this.getById(id)
    if (!partner) return null
    const newStatus = partner.status === 'active' ? 'inactive' : 'active'
    return this.update(id, { status: newStatus })
  },

  getActiveCount(): number {
    return partners.filter((p) => p.status === 'active').length
  },

  getTotalCount(): number {
    return partners.length
  },
}
