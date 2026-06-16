import { Router, type Request, type Response } from 'express'
import { authorizationService } from '../services/authorizationService.js'
import { materialService } from '../services/materialService.js'
import { partnerService } from '../services/partnerService.js'
import { authMiddleware, type AuthRequest, requireRole } from '../middleware/auth.js'
import type { AuthorizationCreateInput, AuthorizationUpdateInput } from '../../shared/index.js'

const router = Router()

router.use(authMiddleware)

router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const status = req.query.status as string | undefined
    const materialId = req.query.materialId as string | undefined

    let partnerId: string | undefined
    if (req.user?.role === 'partner') {
      partnerId = req.user.partnerId
    } else {
      partnerId = req.query.partnerId as string | undefined
    }

    const result = authorizationService.getAll(page, pageSize, { status, partnerId, materialId })

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取授权列表失败',
    })
  }
})

router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const auth = authorizationService.getById(id)

    if (!auth) {
      res.status(404).json({
        success: false,
        error: '授权不存在',
      })
      return
    }

    if (req.user?.role === 'partner' && auth.partnerId !== req.user.partnerId) {
      res.status(403).json({
        success: false,
        error: '权限不足',
      })
      return
    }

    res.json({
      success: true,
      data: auth,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取授权详情失败',
    })
  }
})

router.post('/', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const input = req.body as AuthorizationCreateInput
    const userId = req.user?.id

    if (!userId) {
      res.status(401).json({
        success: false,
        error: '未认证',
      })
      return
    }

    if (!input.materialId || !input.partnerId || !input.scope || !input.startDate || !input.endDate) {
      res.status(400).json({
        success: false,
        error: '素材ID、合作方ID、授权范围、开始日期和结束日期不能为空',
      })
      return
    }

    const material = materialService.getById(input.materialId)
    const partner = partnerService.getById(input.partnerId)

    if (!material) {
      res.status(404).json({
        success: false,
        error: '素材不存在',
      })
      return
    }

    if (!partner) {
      res.status(404).json({
        success: false,
        error: '合作方不存在',
      })
      return
    }

    const auth = authorizationService.create(input, userId)

    if (auth) {
      auth.materialTitle = material.title
      auth.materialThumbnail = material.thumbnail
      auth.materialType = material.type
      auth.partnerName = partner.name
      materialService.updateStatus(material.id, 'authorized')
    }

    res.status(201).json({
      success: true,
      data: auth,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建授权失败',
    })
  }
})

router.put('/:id', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const input = req.body as AuthorizationUpdateInput

    const auth = authorizationService.update(id, input)

    if (!auth) {
      res.status(404).json({
        success: false,
        error: '授权不存在',
      })
      return
    }

    res.json({
      success: true,
      data: auth,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新授权失败',
    })
  }
})

router.post('/:id/revoke', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const auth = authorizationService.revoke(id)

    if (!auth) {
      res.status(404).json({
        success: false,
        error: '授权不存在',
      })
      return
    }

    res.json({
      success: true,
      data: auth,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '撤销授权失败',
    })
  }
})

router.post('/:id/renew', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { endDate } = req.body as { endDate: string }

    if (!endDate) {
      res.status(400).json({
        success: false,
        error: '新的结束日期不能为空',
      })
      return
    }

    const auth = authorizationService.getById(id)
    if (!auth) {
      res.status(404).json({
        success: false,
        error: '授权不存在',
      })
      return
    }

    if (req.user?.role === 'partner' && auth.partnerId !== req.user.partnerId) {
      res.status(403).json({
        success: false,
        error: '您没有对该授权进行续期的权限',
      })
      return
    }

    if (req.user?.role === 'partner') {
      const updated = authorizationService.update(id, { status: 'pending_renewal' })
      if (!updated) {
        res.status(500).json({
          success: false,
          error: '提交续期申请失败',
        })
        return
      }
      res.json({
        success: true,
        data: updated,
        message: '续期申请已提交，等待管理员审核',
      })
      return
    }

    const updatedAuth = authorizationService.renew(id, endDate)

    res.json({
      success: true,
      data: updatedAuth,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '续期失败',
    })
  }
})

router.delete('/:id', requireRole('admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const deleted = authorizationService.delete(id)

    if (!deleted) {
      res.status(404).json({
        success: false,
        error: '授权不存在',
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
      error: '删除授权失败',
    })
  }
})

export default router
