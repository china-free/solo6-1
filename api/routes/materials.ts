import { Router, type Request, type Response } from 'express'
import { materialService } from '../services/materialService.js'
import { authMiddleware, type AuthRequest, requireRole } from '../middleware/auth.js'
import type { Material, MaterialCreateInput, MaterialUpdateInput } from '../../shared/index.js'

const router = Router()

router.use(authMiddleware)

router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const type = req.query.type as string | undefined
    const status = req.query.status as string | undefined
    const search = req.query.search as string | undefined

    let partnerId: string | undefined
    if (req.user?.role === 'partner') {
      partnerId = req.user.partnerId
    }

    const result = materialService.getAll(page, pageSize, { type, status, search, partnerId })

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取素材列表失败',
    })
  }
})

router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const material = materialService.getById(id)

    if (!material) {
      res.status(404).json({
        success: false,
        error: '素材不存在',
      })
      return
    }

    if (req.user?.role === 'partner') {
      const partnerId = req.user.partnerId
      if (!partnerId || !materialService.isPartnerAuthorized(id, partnerId)) {
        res.status(403).json({
          success: false,
          error: '您没有访问该素材的权限',
        })
        return
      }
    }

    res.json({
      success: true,
      data: material,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取素材详情失败',
    })
  }
})

router.post('/', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const input = req.body as MaterialCreateInput
    const userId = req.user?.id

    if (!userId) {
      res.status(401).json({
        success: false,
        error: '未认证',
      })
      return
    }

    if (!input.title || !input.type || !input.format || !input.fileSize) {
      res.status(400).json({
        success: false,
        error: '标题、类型、格式和文件大小不能为空',
      })
      return
    }

    const material = materialService.create(input, userId)

    res.status(201).json({
      success: true,
      data: material,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建素材失败',
    })
  }
})

router.put('/:id', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const input = req.body as MaterialUpdateInput

    const material = materialService.update(id, input)

    if (!material) {
      res.status(404).json({
        success: false,
        error: '素材不存在',
      })
      return
    }

    res.json({
      success: true,
      data: material,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新素材失败',
    })
  }
})

router.delete('/:id', requireRole('admin'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const deleted = materialService.delete(id)

    if (!deleted) {
      res.status(404).json({
        success: false,
        error: '素材不存在',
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
      error: '删除素材失败',
    })
  }
})

router.patch('/:id/status', requireRole('admin', 'producer'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { status } = req.body as { status: string }

    if (!status) {
      res.status(400).json({
        success: false,
        error: '状态不能为空',
      })
      return
    }

    const material = materialService.updateStatus(id, status as Material['status'])

    if (!material) {
      res.status(404).json({
        success: false,
        error: '素材不存在',
      })
      return
    }

    res.json({
      success: true,
      data: material,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新素材状态失败',
    })
  }
})

export default router
