import type { Request, Response, NextFunction } from 'express'
import type { User, UserRole } from '../../shared/index.js'

const JWT_SECRET = 'mock-jwt-secret-key-for-development'

export interface AuthRequest extends Request {
  user?: User
}

const base64UrlEncode = (str: string): string => {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

const base64UrlDecode = (str: string): string => {
  str = str.replace(/-/g, '+').replace(/_/g, '/')
  while (str.length % 4) str += '='
  return Buffer.from(str, 'base64').toString()
}

export const generateToken = (user: User): string => {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = base64UrlEncode(
    JSON.stringify({
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      partnerId: user.partnerId,
      email: user.email,
      phone: user.phone,
      exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
    }),
  )
  const signature = base64UrlEncode(JWT_SECRET + '.' + header + '.' + payload)
  return `${header}.${payload}.${signature}`
}

export const verifyToken = (token: string): User | null => {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const [header, payload, signature] = parts
    const expectedSignature = base64UrlEncode(JWT_SECRET + '.' + header + '.' + payload)

    if (signature !== expectedSignature) return null

    const decoded = JSON.parse(base64UrlDecode(payload))
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
      return null
    }

    return decoded as User
  } catch {
    return null
  }
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: '未提供认证令牌',
    })
    return
  }

  const token = authHeader.slice(7)
  const decoded = verifyToken(token)

  if (!decoded) {
    res.status(401).json({
      success: false,
      error: '无效或过期的令牌',
    })
    return
  }

  req.user = decoded as unknown as User
  next()
}

export const requireRole = (...roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: '未认证',
      })
      return
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: '权限不足',
      })
      return
    }

    next()
  }
}
