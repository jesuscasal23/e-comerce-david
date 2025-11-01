import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 chars'),
  name: z.string().min(2).optional(),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})
