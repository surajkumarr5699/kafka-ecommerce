import { Router, Request, Response } from 'express';
import { PaymentRepository } from '../repositories/payment.repository';
import { Logger } from '@ecommerce/common';

export function createPaymentRoutes(
  paymentRepository: PaymentRepository,
  logger: Logger
): Router {
  const router = Router();

  // Get payment by ID
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const payment = await paymentRepository.findById(id);

      if (!payment) {
        return res.status(404).json({ error: 'Payment not found' });
      }

      res.json(payment);
    } catch (error) {
      logger.error('Error fetching payment', { error });
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get payment by order ID
  router.get('/order/:orderId', async (req: Request, res: Response) => {
    try {
      const { orderId } = req.params;
      const payment = await paymentRepository.findByOrderId(orderId);

      if (!payment) {
        return res.status(404).json({ error: 'Payment not found for order' });
      }

      res.json(payment);
    } catch (error) {
      logger.error('Error fetching payment by order', { error });
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get all payments (with optional status filter)
  router.get('/', async (req: Request, res: Response) => {
    try {
      const { status } = req.query;

      let payments;
      if (status && typeof status === 'string') {
        payments = await paymentRepository.findByStatus(status as any);
      } else {
        payments = await paymentRepository.findAll();
      }

      res.json(payments);
    } catch (error) {
      logger.error('Error fetching payments', { error });
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}
