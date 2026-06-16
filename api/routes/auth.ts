import { Router, type Request, type Response } from 'express'
import { authService } from '../services/authService.js'
import { authMiddleware, type AuthRequest } from '../middleware/auth.js'
import type { LoginInput } from '../../shared/index.js'

const router = Router()

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password, role } = req.body as LoginInput

    if (!username || !password || !role) {
      res.status(400).json({
        success: false,
        error: '用户名、密码和角色不能为空',
      })
      return
    }

    const result = authService.login({ username, password, role })

    if (!result) {
      res.status(401).json({
        success: false,
        error: '用户名、密码或角色错误',
      })
      return
    }

    res.json({
      success: true,
      data: result,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '登录失败',
    })
  }
})

router.post('/logout', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({
    success: true,
    message: '退出登录成功',
  })
})

router.get('/me', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id
    if (!userId) {
      res.status(401).json({
        success: false,
        error: '未认证',
      })
      return
    }

    const user = authService.getUserById(userId)
    if (!user) {
      res.status(404).json({
        success: false,
        error: '用户不存在',
      })
      return
    }

    res.json({
      success: true,
      data: user,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取用户信息失败',
    })
  }
})

export default router
