import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';

export function createOrderRoutes(orderController: OrderController): Router {
  const router = Router();

  /**
   * @swagger
   * /api/v1/orders:
   *   post:
   *     summary: Create a new order
   *     tags: [Orders]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - customerId
   *               - customerEmail
   *               - items
   *             properties:
   *               customerId:
   *                 type: string
   *               customerEmail:
   *                 type: string
   *               items:
   *                 type: array
   *                 items:
   *                   type: object
   *     responses:
   *       201:
   *         description: Order created successfully
   */
  router.post('/', orderController.createOrder);

  /**
   * @swagger
   * /api/v1/orders:
   *   get:
   *     summary: Get all orders
   *     tags: [Orders]
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: List of orders
   */
  router.get('/', orderController.getAllOrders);

  /**
   * @swagger
   * /api/v1/orders/{id}:
   *   get:
   *     summary: Get order by ID
   *     tags: [Orders]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Order details
   *       404:
   *         description: Order not found
   */
  router.get('/:id', orderController.getOrderById);

  /**
   * @swagger
   * /api/v1/orders/customer/{customerId}:
   *   get:
   *     summary: Get orders by customer ID
   *     tags: [Orders]
   *     parameters:
   *       - in: path
   *         name: customerId
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: List of customer orders
   */
  router.get('/customer/:customerId', orderController.getOrdersByCustomer);

  /**
   * @swagger
   * /api/v1/orders/{id}/status:
   *   patch:
   *     summary: Update order status
   *     tags: [Orders]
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
   *             properties:
   *               status:
   *                 type: string
   *     responses:
   *       200:
   *         description: Order status updated
   */
  router.patch('/:id/status', orderController.updateOrderStatus);

  /**
   * @swagger
   * /api/v1/orders/{id}/cancel:
   *   post:
   *     summary: Cancel an order
   *     tags: [Orders]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Order cancelled
   */
  router.post('/:id/cancel', orderController.cancelOrder);

  /**
   * @swagger
   * /api/v1/orders/{id}/details:
   *   get:
   *     summary: Get enriched order details with payment and stock info
   *     tags: [Orders]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Enriched order details
   */
  router.get('/:id/details', orderController.getEnrichedOrderDetails);

  return router;
}
