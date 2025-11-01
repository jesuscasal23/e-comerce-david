import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET!
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || JWT_SECRET + '_refresh'

export const signToken = (
  payload: string | Buffer | object,
  expiresIn: string | number = '15m'
) => {
  if (!JWT_SECRET) throw new Error('JWT_SECRET is not defined')
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as jwt.SignOptions)
}

export const signRefreshToken = (payload: object) => {
  if (!REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET is not defined')
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' })
}

export const verifyToken = (token: string): any => {
  if (!JWT_SECRET) throw new Error('JWT_SECRET is not defined')
  return jwt.verify(token, JWT_SECRET)
}

export const verifyRefreshToken = (token: string): any => {
  if (!REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET is not defined')
  return jwt.verify(token, REFRESH_SECRET)
}
