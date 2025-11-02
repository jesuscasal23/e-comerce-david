import { prisma } from '../utils/db'
import {
  CreateProductSchemaType,
  UpdateProductSchemaType,
} from '../validation/product.schema'

export const getProducts = async (query: any) => {
  const { search, category, page, limit } = query
  const skip = (page - 1) * limit

  const where: any = {}
  if (search) where.name = { contains: search, mode: 'insensitive' }
  if (category) where.category = category

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({ where }),
  ])

  return { products, total, page, pages: Math.ceil(total / limit) }
}

export const createProduct = async (data: CreateProductSchemaType) => {
  return prisma.product.create({ data })
}

export const updateProduct = async (
  id: string,
  data: UpdateProductSchemaType
) => {
  return prisma.product.update({ where: { id }, data })
}

export const deleteProduct = async (id: string) => {
  return prisma.product.delete({ where: { id } })
}
