import { Router, type Response } from 'express'
import { materialService } from '../services/materialService.js'
import { borrowService } from '../services/borrowService.js'
import { authorizationService } from '../services/authorizationService.js'
import { partnerService } from '../services/partnerService.js'
import { authMiddleware, type AuthRequest } from '../middleware/auth.js'
import type { DashboardStats } from '../../shared/index.js'

const router = Router()

router.use(authMiddleware)

router.get('/stats', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userRole = req.user?.role
    const userId = req.user?.id
    const partnerId = req.user?.partnerId

    if (userRole === 'partner' && partnerId) {
      const materialsResult = materialService.getAll(1, 999, { partnerId })
      const borrowedMaterials = materialsResult.items.filter((m) => m.status === 'borrowed').length
      const borrowResult = borrowService.getAll(1, 999, { requesterId: userId })
      const pendingBorrowRequests = borrowResult.items.filter((b) => b.status === 'pending').length
      const authResult = authorizationService.getAll(1, 999, { partnerId })
      const activeAuthorizations = authResult.items.filter((a) => a.status === 'active').length
      const expiringAuthorizations = authResult.items.filter((a) => {
        const endDate = new Date(a.endDate)
        const now = new Date()
        const future = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
        return a.status === 'active' && endDate >= now && endDate <= future
      }).length

      const stats: DashboardStats = {
        totalMaterials: materialsResult.total,
        borrowedMaterials,
        expiringAuthorizations,
        pendingBorrowRequests,
        activeAuthorizations,
        totalPartners: 0,
      }

      res.json({
        success: true,
        data: stats,
      })
      return
    }

    const materialsResult = materialService.getAll(1, 999)
    const borrowedMaterials = materialsResult.items.filter((m) => m.status === 'borrowed').length

    const stats: DashboardStats = {
      totalMaterials: materialsResult.total,
      borrowedMaterials,
      expiringAuthorizations: authorizationService.getExpiringCount(30),
      pendingBorrowRequests: borrowService.getPendingCount(),
      activeAuthorizations: authorizationService.getActiveCount(),
      totalPartners: partnerService.getTotalCount(),
    }

    res.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取统计数据失败',
    })
  }
})

export default router
