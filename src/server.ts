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
