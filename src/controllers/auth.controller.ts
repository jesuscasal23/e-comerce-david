import { Request, Response } from 'express'
import { registerSchema, loginSchema } from '../validation/auth.schema'
import * as authService from '../services/auth.service'
import { signToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt'
import { prisma } from '../utils/db'

export const register = async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message })
  }

  try {
    const user = await authService.register(
      parsed.data.email,
      parsed.data.password,
      parsed.data.name
    )
    res.status(201).json({ user })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
}

export const login = async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message })
  }

  try {
    const result = await authService.login(
      parsed.data.email,
      parsed.data.password
    )
    res.json(result)
  } catch (error: any) {
    res.status(401).json({ error: error.message })
  }
}

export const me = async (req: any, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: { id: true, email: true, name: true, role: true },
  })
  res.json(user)
}

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.body
  if (!refreshToken) return res.status(401).json({ error: 'No token' })

  try {
    const payload = verifyRefreshToken(refreshToken)
    const newAccess = signToken(payload, '15m')
    const newRefresh = signRefreshToken(payload)
    res.json({ accessToken: newAccess, refreshToken: newRefresh })
  } catch {
    res.status(401).json({ error: 'Invalid refresh token' })
  }
}
