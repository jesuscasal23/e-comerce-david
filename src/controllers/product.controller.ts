// src/controllers/product.controller.ts
import { Request, Response } from 'express'
import * as productService from '../services/product.service'
import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
} from '../validation/product.schema'

export const getAll = async (req: Request, res: Response) => {
  const query = productQuerySchema.parse(req.query)
  const result = await productService.getProducts(query)
  res.json(result)
}

export const create = async (req: Request, res: Response) => {
  const data = createProductSchema.parse(req.body)
  const product = await productService.createProduct(data)
  res.status(201).json(product)
}

export const update = async (req: Request, res: Response) => {
  const data = updateProductSchema.parse(req.body)
  const product = await productService.updateProduct(req.params.id, data)
  res.json(product)
}

export const remove = async (req: Request, res: Response) => {
  await productService.deleteProduct(req.params.id)
  res.status(204).send()
}
