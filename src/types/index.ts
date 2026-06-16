import type {
  UserRole,
  MaterialType,
  MaterialStatus,
  BorrowStatus,
  AuthorizationStatus,
  PartnerStatus,
  User,
  Material,
  BorrowRequest,
  Authorization,
  Partner,
  PaginatedResponse,
  MaterialCreateInput,
  MaterialUpdateInput,
  BorrowCreateInput,
  BorrowApproveInput,
  AuthorizationCreateInput,
  AuthorizationUpdateInput,
  PartnerCreateInput,
  PartnerUpdateInput,
  LoginInput,
  LoginResponse,
  DashboardStats,
} from '../../shared'

export type {
  UserRole,
  MaterialType,
  MaterialStatus,
  BorrowStatus,
  AuthorizationStatus,
  PartnerStatus,
  User,
  Material,
  BorrowRequest,
  Authorization,
  Partner,
  PaginatedResponse,
  MaterialCreateInput,
  MaterialUpdateInput,
  BorrowCreateInput,
  BorrowApproveInput,
  AuthorizationCreateInput,
  AuthorizationUpdateInput,
  PartnerCreateInput,
  PartnerUpdateInput,
  LoginInput,
  LoginResponse,
  DashboardStats,
}

export interface PaginationParams {
  page?: number
  pageSize?: number
  keyword?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface SelectOption<T = string | number> {
  label: string
  value: T
  disabled?: boolean
}

export interface TreeNode {
  id: string
  label: string
  children?: TreeNode[]
  icon?: string
  isLeaf?: boolean
}
