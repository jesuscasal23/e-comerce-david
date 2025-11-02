import { prisma } from '../utils/db'
import { redis } from '../utils/redis'
import { io } from '../server'

const CART_KEY = (userId: string) => `cart:${userId}`

export const addToCart = async (
  userId: string,
  productId: string,
  quantity: number
) => {
  const product = await prisma.product.findUnique({ where: { id: productId } })
  if (!product || product.stock < quantity) {
    throw new Error('Product not available')
  }

  const key = CART_KEY(userId)
  const existing = await redis.hget(key, productId)
  const newQty = existing ? parseInt(existing as string) + quantity : quantity

  if (newQty > product.stock) {
    throw new Error('Not enough stock')
  }

  await redis.hset(key, { [productId]: newQty.toString() })
  await redis.expire(key, 7 * 24 * 60 * 60) // 7 days

  io.to(userId).emit('cart-update', await getCart(userId))
  return getCart(userId)
}

export const getCart = async (userId: string) => {
  const key = CART_KEY(userId)
  const items = await redis.hgetall(key)

  if (!items) return { items: [], total: 0 }

  const productIds = Object.keys(items)

  if (productIds.length === 0) return { items: [], total: 0 }

  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  })

  const cartItems = products.map(p => ({
    product: p,
    quantity: parseInt(items[p.id] as string),
  }))

  const total = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )

  return { items: cartItems, total }
}

export const removeFromCart = async (userId: string, productId: string) => {
  const key = CART_KEY(userId)
  await redis.hdel(key, productId)
  io.to(userId).emit('cart-update', await getCart(userId))
  return getCart(userId)
}

export const clearCart = async (userId: string) => {
  const key = CART_KEY(userId)
  await redis.del(key)
  io.to(userId).emit('cart-update', { items: [], total: 0 })
}
