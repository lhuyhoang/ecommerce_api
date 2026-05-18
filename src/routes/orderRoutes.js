import express from 'express';
import { createOrder, getMyOrders, getOrder, updateOrderStatus } from '../controllers/orderController.js';
import { protect, adminOnly } from '../middlewares/auth.js';
import { validate, orderSchema } from '../middlewares/validate.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Quản lý đơn hàng
 */

/**
 * @swagger
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Tạo đơn hàng từ giỏ hàng hiện tại
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [shippingAddress]
 *             properties:
 *               shippingAddress:
 *                 type: object
 *                 required: [street, city, postalCode, country]
 *                 properties:
 *                   street:
 *                     type: string
 *                     example: 123 Đường Lê Lợi
 *                   city:
 *                     type: string
 *                     example: Hà Nội
 *                   state:
 *                     type: string
 *                   postalCode:
 *                     type: string
 *                     example: "100000"
 *                   country:
 *                     type: string
 *                     example: Vietnam
 *               paymentMethod:
 *                 type: string
 *                 example: COD
 *     responses:
 *       201:
 *         description: Tạo đơn hàng thành công
 *       400:
 *         description: Giỏ hàng trống hoặc sản phẩm không đủ tồn kho
 *   get:
 *     tags: [Orders]
 *     summary: Lấy danh sách đơn hàng của tôi
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách đơn hàng
 */
router.route('/').post(protect, validate(orderSchema), createOrder).get(protect, getMyOrders);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Lấy chi tiết đơn hàng
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Chi tiết đơn hàng
 *       403:
 *         description: Không có quyền xem đơn hàng này
 *       404:
 *         description: Đơn hàng không tồn tại
 */
router.get('/:id', protect, getOrder);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   put:
 *     tags: [Orders]
 *     summary: Cập nhật trạng thái đơn hàng (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, processing, shipped, delivered, cancelled]
 *     responses:
 *       200:
 *         description: Cập nhật trạng thái thành công
 *       400:
 *         description: Trạng thái không hợp lệ
 */
router.put('/:id/status', protect, adminOnly, updateOrderStatus);

export default router;
