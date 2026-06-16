import { mockUsers, type UserWithPassword } from '../data/mockData.js'
import { generateToken } from '../middleware/auth.js'
import type { User, LoginInput, LoginResponse } from '../../shared/index.js'

let users = [...mockUsers]

export const authService = {
  login(input: LoginInput): LoginResponse | null {
    const user = users.find(
      (u) => u.username === input.username && u.password === input.password && u.role === input.role,
    )

    if (!user) return null

    const { password, ...userWithoutPassword } = user
    const token = generateToken(userWithoutPassword as User)

    return {
      token,
      user: userWithoutPassword as User,
    }
  },

  getUserById(id: string): User | null {
    const user = users.find((u) => u.id === id)
    if (!user) return null
    const { password, ...userWithoutPassword } = user
    return userWithoutPassword as User
  },

  getAllUsers(): User[] {
    return users.map(({ password, ...user }) => user as User)
  },
}
