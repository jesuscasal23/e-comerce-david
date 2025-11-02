// src/server.ts
import express from 'express'
import http from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { prisma } from './utils/db'
import { redis } from './utils/redis'
import authRoutes from './routes/auth.routes'
import swaggerUi from 'swagger-ui-express'
import { specs } from './swager'
import productRoutes from './routes/product.routes'
import cartRoutes from './routes/cart.routes'
import { verifyToken } from './utils/jwt'

// Extend Socket interface to include custom properties
declare module 'socket.io' {
  interface Socket {
    userId?: string
  }
}

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: '*' },
})

// Middleware
app.use(cors())
app.use(helmet())
app.use(morgan('dev'))
app.use(express.json())

// Health Check
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`

    let redisStatus = 'failed'
    try {
      const ping = await redis.ping()
      redisStatus = ping === 'PONG' ? 'connected' : 'failed'
    } catch {
      redisStatus = 'failed'
    }

    res.json({
      status: 'OK',
      db: 'connected',
      redis: redisStatus,
    })
  } catch (error: any) {
    res.status(500).json({
      status: 'ERROR',
      db: 'disconnected',
      redis: 'failed',
      message: error.message,
    })
  }
})

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/cart', cartRoutes)

// Socket.io: Join user room
io.use((socket, next) => {
  const token = socket.handshake.auth.token
  if (token) {
    try {
      const payload = verifyToken(token.split(' ')[1])
      socket.userId = payload.userId
      next()
    } catch {
      next(new Error('Authentication error'))
    }
  } else {
    next(new Error('No token'))
  }
})

io.on('connection', socket => {
  if (socket.userId) {
    socket.join(socket.userId)
    console.log(`User ${socket.userId} connected to cart updates`)
  }
})
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs))

app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

const PORT = process.env.PORT || 5000

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
  console.log(`📊 Health: http://localhost:${PORT}/health`)
})

export { io }
