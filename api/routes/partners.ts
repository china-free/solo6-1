import { Router, type Request, type Response } from 'express'
import { partnerService } from '../services/partnerService.js'
import { authMiddleware, type AuthRequest, requireRole } from '../middleware/auth.js'
import type { PartnerCreateInput, PartnerUpdateInput } from '../../shared/index.js'

const router = Router()

router.use(authMiddleware)

router.get('/', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const status = req.query.status as string | undefined
    const search = req.query.search as string | undefined

    const result = partnerService.getAll(page, pageSize, { status, search })

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取合作方列表失败',
    })
  }
})

router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    if (req.user?.role === 'partner' && req.user.partnerId !== id) {
      res.status(403).json({
        success: false,
        error: '您没有访问该合作方信息的权限',
      })
      return
    }

    const partner = partnerService.getById(id)

    if (!partner) {
      res.status(404).json({
        success: false,
        error: '合作方不存在',
      })
      return
    }

    res.json({
      success: true,
      data: partner,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取合作方详情失败',
    })
  }
})

router.post('/', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const input = req.body as PartnerCreateInput

    if (!input.name || !input.contactPerson || !input.email || !input.phone || !input.company) {
      res.status(400).json({
        success: false,
        error: '名称、联系人、邮箱、电话和公司不能为空',
      })
      return
    }

    const partner = partnerService.create(input)

    res.status(201).json({
      success: true,
      data: partner,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建合作方失败',
    })
  }
})

router.put('/:id', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const input = req.body as PartnerUpdateInput

    const partner = partnerService.update(id, input)

    if (!partner) {
      res.status(404).json({
        success: false,
        error: '合作方不存在',
      })
      return
    }

    res.json({
      success: true,
      data: partner,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新合作方失败',
    })
  }
})

router.delete('/:id', requireRole('admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const deleted = partnerService.delete(id)

    if (!deleted) {
      res.status(404).json({
        success: false,
        error: '合作方不存在',
      })
      return
    }

    res.json({
      success: true,
      message: '删除成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '删除合作方失败',
    })
  }
})

router.patch('/:id/toggle-status', requireRole('admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const partner = partnerService.toggleStatus(id)

    if (!partner) {
      res.status(404).json({
        success: false,
        error: '合作方不存在',
      })
      return
    }

    res.json({
      success: true,
      data: partner,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新合作方状态失败',
    })
  }
})

export default router
