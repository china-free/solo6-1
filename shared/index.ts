export type UserRole = 'admin' | 'producer' | 'partner';

export type MaterialType = 'video' | 'audio' | 'image' | 'document' | 'other';

export type MaterialStatus = 'available' | 'borrowed' | 'authorized' | 'archived';

export type BorrowStatus = 'pending' | 'approved' | 'rejected' | 'returned' | 'confirmed';

export type AuthorizationStatus = 'active' | 'expired' | 'revoked' | 'pending_renewal';

export type PartnerStatus = 'active' | 'inactive';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email: string;
  phone: string;
  partnerId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Material {
  id: string;
  title: string;
  description: string;
  type: MaterialType;
  format: string;
  duration?: string;
  resolution?: string;
  fileSize: number;
  thumbnail: string;
  filePath: string;
  status: MaterialStatus;
  tags: string[];
  usageRestriction: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface BorrowRequest {
  id: string;
  materialId: string;
  materialTitle: string;
  materialThumbnail: string;
  requesterId: string;
  requesterName: string;
  purpose: string;
  projectName: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  status: BorrowStatus;
  approverId?: string;
  approverName?: string;
  approvalComment?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Authorization {
  id: string;
  materialId: string;
  materialTitle: string;
  materialThumbnail: string;
  materialType: MaterialType;
  partnerId: string;
  partnerName: string;
  scope: string;
  usageRestriction: string;
  startDate: string;
  endDate: string;
  status: AuthorizationStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Partner {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  company: string;
  status: PartnerStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface MaterialCreateInput {
  title: string;
  description: string;
  type: MaterialType;
  format: string;
  duration?: string;
  resolution?: string;
  fileSize: number;
  thumbnail?: string;
  filePath?: string;
  tags: string[];
  usageRestriction: string;
}

export interface MaterialUpdateInput extends Partial<MaterialCreateInput> {
  status?: MaterialStatus;
}

export interface BorrowCreateInput {
  materialId: string;
  purpose: string;
  projectName: string;
  expectedReturnDate: string;
}

export interface BorrowApproveInput {
  approved: boolean;
  comment?: string;
}

export interface AuthorizationCreateInput {
  materialId: string;
  partnerId: string;
  scope: string;
  usageRestriction: string;
  startDate: string;
  endDate: string;
}

export interface AuthorizationUpdateInput {
  scope?: string;
  usageRestriction?: string;
  startDate?: string;
  endDate?: string;
  status?: AuthorizationStatus;
}

export interface PartnerCreateInput {
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  company: string;
}

export interface PartnerUpdateInput extends Partial<PartnerCreateInput> {
  status?: PartnerStatus;
}

export interface LoginInput {
  username: string;
  password: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface DashboardStats {
  totalMaterials: number;
  borrowedMaterials: number;
  expiringAuthorizations: number;
  pendingBorrowRequests: number;
  activeAuthorizations: number;
  totalPartners: number;
}
