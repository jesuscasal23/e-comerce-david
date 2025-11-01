import { prisma } from '../utils/db'
import { hashPassword, verifyPassword } from '../utils/password'
import { signToken, signRefreshToken } from '../utils/jwt'

export const register = async (
  email: string,
  password: string,
  name?: string
) => {
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw new Error('User already exists')

  const hashed = await hashPassword(password)
  const user = await prisma.user.create({
    data: { email, password: hashed, name, role: 'CUSTOMER' },
    select: { id: true, email: true, name: true, role: true },
  })

  return user
}

export const login = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, password: true, role: true, email: true },
  })

  if (!user || !(await verifyPassword(password, user.password))) {
    throw new Error('Invalid credentials')
  }

  const payload = { userId: user.id, role: user.role }
  return {
    user: { id: user.id, email: user.email, role: user.role },
    accessToken: signToken(payload),
    refreshToken: signRefreshToken(payload),
  }
}
