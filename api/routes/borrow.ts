import { Router, type Request, type Response } from 'express'
import { borrowService } from '../services/borrowService.js'
import { materialService } from '../services/materialService.js'
import { authMiddleware, type AuthRequest, requireRole } from '../middleware/auth.js'
import type { BorrowCreateInput, BorrowApproveInput } from '../../shared/index.js'

const router = Router()

router.use(authMiddleware)

router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const status = req.query.status as string | undefined
    const materialId = req.query.materialId as string | undefined

    let requesterId: string | undefined
    if (req.user?.role === 'partner') {
      requesterId = req.user.id
    } else {
      requesterId = req.query.requesterId as string | undefined
    }

    const result = borrowService.getAll(page, pageSize, { status, requesterId, materialId })

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取借调申请列表失败',
    })
  }
})

router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const borrow = borrowService.getById(id)

    if (!borrow) {
      res.status(404).json({
        success: false,
        error: '借调申请不存在',
      })
      return
    }

    if (req.user?.role === 'partner' && borrow.requesterId !== req.user.id) {
      res.status(403).json({
        success: false,
        error: '权限不足',
      })
      return
    }

    res.json({
      success: true,
      data: borrow,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取借调申请详情失败',
    })
  }
})

router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const input = req.body as BorrowCreateInput
    const userId = req.user?.id
    const userName = req.user?.name
    const userRole = req.user?.role

    if (!userId || !userName) {
      res.status(401).json({
        success: false,
        error: '未认证',
      })
      return
    }

    if (!input.materialId || !input.purpose || !input.projectName || !input.expectedReturnDate) {
      res.status(400).json({
        success: false,
        error: '素材ID、用途、项目名称和预计归还日期不能为空',
      })
      return
    }

    const material = materialService.getById(input.materialId)
    if (!material) {
      res.status(404).json({
        success: false,
        error: '素材不存在',
      })
      return
    }

    if (userRole === 'partner') {
      const partnerId = req.user?.partnerId
      if (!partnerId || !materialService.isPartnerAuthorized(input.materialId, partnerId)) {
        res.status(403).json({
          success: false,
          error: '您没有借调该素材的权限，该素材未授权给您的合作方',
        })
        return
      }
    }

    const borrow = borrowService.create(input, userId, userName)

    if (borrow) {
      borrow.materialTitle = material.title
      borrow.materialThumbnail = material.thumbnail
    }

    res.status(201).json({
      success: true,
      data: borrow,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建借调申请失败',
    })
  }
})

router.post('/:id/approve', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const input = req.body as BorrowApproveInput
    const userId = req.user?.id
    const userName = req.user?.name

    if (!userId || !userName) {
      res.status(401).json({
        success: false,
        error: '未认证',
      })
      return
    }

    if (typeof input.approved !== 'boolean') {
      res.status(400).json({
        success: false,
        error: '审批结果不能为空',
      })
      return
    }

    const borrow = borrowService.approve(id, input, userId, userName)

    if (!borrow) {
      res.status(404).json({
        success: false,
        error: '借调申请不存在',
      })
      return
    }

    if (input.approved) {
      materialService.updateStatus(borrow.materialId, 'borrowed')
    }

    res.json({
      success: true,
      data: borrow,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '审批失败',
    })
  }
})

router.post('/:id/return', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const borrow = borrowService.getById(id)
    if (!borrow) {
      res.status(404).json({
        success: false,
        error: '借调申请不存在',
      })
      return
    }

    if (req.user?.role === 'partner' && borrow.requesterId !== req.user.id) {
      res.status(403).json({
        success: false,
        error: '权限不足',
      })
      return
    }

    const updated = borrowService.returnMaterial(id)

    res.json({
      success: true,
      data: updated,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '归还失败',
    })
  }
})

router.post('/:id/confirm', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const borrow = borrowService.getById(id)
    if (!borrow) {
      res.status(404).json({
        success: false,
        error: '借调申请不存在',
      })
      return
    }

    const updated = borrowService.confirmReturn(id)

    if (updated) {
      materialService.updateStatus(borrow.materialId, 'available')
    }

    res.json({
      success: true,
      data: updated,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '确认归还失败',
    })
  }
})

router.delete('/:id', requireRole('admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const deleted = borrowService.delete(id)

    if (!deleted) {
      res.status(404).json({
        success: false,
        error: '借调申请不存在',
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
      error: '删除借调申请失败',
    })
  }
})

export default router
