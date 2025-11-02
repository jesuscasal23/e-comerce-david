// src/routes/cart.routes.ts
import { Router } from 'express'
import * as cartCtrl from '../controllers/cart.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

/**
 * @swagger
 * tags:
 *   name: Cart
 *   description: Shopping cart
 */

router.use(requireAuth)

/**
 * @swagger
 * /api/cart:
 *   post:
 *     summary: Add to cart
 *     tags: [Cart]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               productId: { type: string }
 *               quantity: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: Updated cart
 */
router.post('/', cartCtrl.add)

/**
 * @swagger
 * /api/cart:
 *   get:
 *     summary: Get cart
 *     tags: [Cart]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Cart contents
 */
router.get('/', cartCtrl.get)

router.delete('/:productId', cartCtrl.remove)
router.delete('/', cartCtrl.clear)

export default router
