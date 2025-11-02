// src/controllers/cart.controller.ts
import { Request, Response } from 'express'
import * as cartService from '../services/cart.service'
import { addToCartSchema } from '../validation/cart.schema'

export const add = async (req: any, res: Response) => {
  const { productId, quantity } = addToCartSchema.parse(req.body)
  const cart = await cartService.addToCart(req.user.userId, productId, quantity)
  res.json(cart)
}

export const get = async (req: any, res: Response) => {
  const cart = await cartService.getCart(req.user.userId)
  res.json(cart)
}

export const remove = async (req: any, res: Response) => {
  const cart = await cartService.removeFromCart(
    req.user.userId,
    req.params.productId
  )
  res.json(cart)
}

export const clear = async (req: any, res: Response) => {
  await cartService.clearCart(req.user.userId)
  res.json({ message: 'Cart cleared' })
}
