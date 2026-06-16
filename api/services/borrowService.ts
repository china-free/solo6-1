import { mockBorrowRequests } from '../data/mockData.js'
import type {
  BorrowRequest,
  BorrowCreateInput,
  BorrowApproveInput,
  PaginatedResponse,
} from '../../shared/index.js'

let borrowRequests = [...mockBorrowRequests]
let nextId = borrowRequests.length + 1

const generateId = (): string => {
  return `borrow-${nextId++}`
}

export const borrowService = {
  getAll(
    page: number = 1,
    pageSize: number = 10,
    filters?: { status?: string; requesterId?: string; materialId?: string },
  ): PaginatedResponse<BorrowRequest> {
    let filtered = [...borrowRequests]

    if (filters?.status) {
      filtered = filtered.filter((b) => b.status === filters.status)
    }

    if (filters?.requesterId) {
      filtered = filtered.filter((b) => b.requesterId === filters.requesterId)
    }

    if (filters?.materialId) {
      filtered = filtered.filter((b) => b.materialId === filters.materialId)
    }

    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const total = filtered.length
    const start = (page - 1) * pageSize
    const items = filtered.slice(start, start + pageSize)

    return { items, total, page, pageSize }
  },

  getById(id: string): BorrowRequest | null {
    return borrowRequests.find((b) => b.id === id) || null
  },

  create(input: BorrowCreateInput, requesterId: string, requesterName: string): BorrowRequest | null {
    const now = new Date().toISOString()
    const newRequest: BorrowRequest = {
      id: generateId(),
      materialId: input.materialId,
      materialTitle: '',
      materialThumbnail: '',
      requesterId,
      requesterName,
      purpose: input.purpose,
      projectName: input.projectName,
      expectedReturnDate: input.expectedReturnDate,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    }
    borrowRequests.unshift(newRequest)
    return newRequest
  },

  approve(
    id: string,
    input: BorrowApproveInput,
    approverId: string,
    approverName: string,
  ): BorrowRequest | null {
    const index = borrowRequests.findIndex((b) => b.id === id)
    if (index === -1) return null

    const now = new Date().toISOString()
    borrowRequests[index] = {
      ...borrowRequests[index],
      status: input.approved ? 'approved' : 'rejected',
      approverId,
      approverName,
      approvalComment: input.comment,
      approvedAt: now,
      updatedAt: now,
    }
    return borrowRequests[index]
  },

  returnMaterial(id: string): BorrowRequest | null {
    const index = borrowRequests.findIndex((b) => b.id === id)
    if (index === -1) return null

    const now = new Date().toISOString()
    borrowRequests[index] = {
      ...borrowRequests[index],
      status: 'returned',
      actualReturnDate: now,
      updatedAt: now,
    }
    return borrowRequests[index]
  },

  confirmReturn(id: string): BorrowRequest | null {
    const index = borrowRequests.findIndex((b) => b.id === id)
    if (index === -1) return null

    const now = new Date().toISOString()
    borrowRequests[index] = {
      ...borrowRequests[index],
      status: 'confirmed',
      updatedAt: now,
    }
    return borrowRequests[index]
  },

  delete(id: string): boolean {
    const index = borrowRequests.findIndex((b) => b.id === id)
    if (index === -1) return false
    borrowRequests.splice(index, 1)
    return true
  },

  getPendingCount(): number {
    return borrowRequests.filter((b) => b.status === 'pending').length
  },
}
