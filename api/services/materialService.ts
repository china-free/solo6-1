import { mockMaterials, mockAuthorizations } from '../data/mockData.js'
import type { Material, MaterialCreateInput, MaterialUpdateInput, PaginatedResponse } from '../../shared/index.js'

let materials = [...mockMaterials]
let authorizations = [...mockAuthorizations]
let nextId = materials.length + 1

const generateId = (): string => {
  return `material-${nextId++}`
}

export const materialService = {
  getAll(
    page: number = 1,
    pageSize: number = 10,
    filters?: { type?: string; status?: string; search?: string; partnerId?: string },
  ): PaginatedResponse<Material> {
    let filtered = [...materials]

    if (filters?.partnerId) {
      const authorizedMaterialIds = authorizations
        .filter((a) => a.partnerId === filters.partnerId && a.status !== 'revoked')
        .map((a) => a.materialId)
      filtered = filtered.filter((m) => authorizedMaterialIds.includes(m.id))
    }

    if (filters?.type) {
      filtered = filtered.filter((m) => m.type === filters.type)
    }

    if (filters?.status) {
      filtered = filtered.filter((m) => m.status === filters.status)
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(
        (m) =>
          m.title.toLowerCase().includes(searchLower) ||
          m.description.toLowerCase().includes(searchLower) ||
          m.tags.some((t) => t.toLowerCase().includes(searchLower)),
      )
    }

    const total = filtered.length
    const start = (page - 1) * pageSize
    const items = filtered.slice(start, start + pageSize)

    return { items, total, page, pageSize }
  },

  getById(id: string): Material | null {
    return materials.find((m) => m.id === id) || null
  },

  isPartnerAuthorized(materialId: string, partnerId: string): boolean {
    return authorizations.some(
      (a) => a.materialId === materialId && a.partnerId === partnerId && a.status !== 'revoked',
    )
  },

  getAuthorizedMaterialIds(partnerId: string): string[] {
    return authorizations
      .filter((a) => a.partnerId === partnerId && a.status !== 'revoked')
      .map((a) => a.materialId)
  },

  create(input: MaterialCreateInput, createdBy: string): Material {
    const now = new Date().toISOString()
    const newMaterial: Material = {
      id: generateId(),
      ...input,
      thumbnail: input.thumbnail || '/thumbnails/default.jpg',
      filePath: input.filePath || '/materials/default',
      status: 'available',
      createdBy,
      createdAt: now,
      updatedAt: now,
    }
    materials.unshift(newMaterial)
    return newMaterial
  },

  update(id: string, input: MaterialUpdateInput): Material | null {
    const index = materials.findIndex((m) => m.id === id)
    if (index === -1) return null

    materials[index] = {
      ...materials[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    return materials[index]
  },

  delete(id: string): boolean {
    const index = materials.findIndex((m) => m.id === id)
    if (index === -1) return false
    materials.splice(index, 1)
    return true
  },

  updateStatus(id: string, status: Material['status']): Material | null {
    return this.update(id, { status })
  },
}
