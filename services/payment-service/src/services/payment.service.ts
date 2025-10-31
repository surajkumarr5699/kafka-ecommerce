import {
  Logger,
  KafkaProducerWrapper,
  OrderCreatedEvent,
  PaymentProcessedEvent,
  PaymentFailedEvent,
  generateId,
  getCurrentTimestamp,
  KAFKA_TOPICS,
} from '@ecommerce/common';
import { PaymentRepository } from '../repositories/payment.repository';
import { IPayment } from '../models/payment.model';

export class PaymentService {
  private logger: Logger;
  private kafkaProducer: KafkaProducerWrapper;
  private paymentRepository: PaymentRepository;

  constructor(
    logger: Logger,
    kafkaProducer: KafkaProducerWrapper,
    paymentRepository: PaymentRepository
  ) {
    this.logger = logger;
    this.kafkaProducer = kafkaProducer;
    this.paymentRepository = paymentRepository;
  }

  async processOrderPayment(orderEvent: OrderCreatedEvent): Promise<void> {
    const { orderId, totalAmount, customerEmail, customerId } = orderEvent.data;

    this.logger.info('Processing payment for order', { orderId, totalAmount });

    try {
      // Check if payment already exists (idempotency)
      const existingPayment = await this.paymentRepository.findByOrderId(orderId);
      if (existingPayment) {
        this.logger.info('Payment already processed for order', { orderId, paymentId: existingPayment.id });
        return;
      }

      // Create payment record
      const payment = await this.paymentRepository.create({
        orderId,
        customerId,
        customerEmail,
        amount: totalAmount,
        status: 'PROCESSING',
        paymentMethod: 'credit_card',
      });

      this.logger.info('Payment record created', { paymentId: payment.id, orderId });

      // Simulate payment processing
      const paymentResult = await this.simulatePaymentGateway(totalAmount);

      if (paymentResult.success) {
        // Update payment status to completed
        await this.paymentRepository.updateStatus((payment._id as any).toString(), 'COMPLETED', {
          transactionId: paymentResult.transactionId,
        });

        await this.publishPaymentProcessedEvent(
          (payment._id as any).toString(),
          orderId,
          totalAmount,
          paymentResult.transactionId as string
        );
      } else {
        // Update payment status to failed
        await this.paymentRepository.updateStatus((payment._id as any).toString(), 'FAILED', {
          failureReason: paymentResult.reason,
        });

        await this.publishPaymentFailedEvent(
          (payment._id as any).toString(),
          orderId,
          totalAmount,
          paymentResult.reason as string
        );
      }
    } catch (error) {
      this.logger.error('Error processing payment', { orderId, error });
      await this.publishPaymentFailedEvent(
        generateId(),
        orderId,
        totalAmount,
        'Payment processing error'
      );
    }
  }

  private async simulatePaymentGateway(amount: number): Promise<{
    success: boolean;
    transactionId?: string;
    reason?: string;
  }> {
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Simulate 90% success rate
    const success = Math.random() > 0.1;

    if (success) {
      return {
        success: true,
        transactionId: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      };
    } else {
      const reasons = [
        'Insufficient funds',
        'Card declined',
        'Invalid card number',
        'Expired card',
      ];
      return {
        success: false,
        reason: reasons[Math.floor(Math.random() * reasons.length)],
      };
    }
  }

  private async publishPaymentProcessedEvent(
    paymentId: string,
    orderId: string,
    amount: number,
    transactionId: string
  ): Promise<void> {
    const event: PaymentProcessedEvent = {
      eventId: generateId(),
      eventType: 'PaymentProcessed',
      timestamp: getCurrentTimestamp(),
      data: {
        paymentId,
        orderId,
        amount,
        status: 'SUCCESS',
        paymentMethod: 'credit_card',
        transactionId,
        processedAt: getCurrentTimestamp(),
      },
    };

    await this.kafkaProducer.sendEvent(KAFKA_TOPICS.PAYMENT_EVENTS, event, orderId);
    this.logger.info('PaymentProcessed event published', { paymentId, orderId, transactionId });
  }

  private async publishPaymentFailedEvent(
    paymentId: string,
    orderId: string,
    amount: number,
    reason: string
  ): Promise<void> {
    const event: PaymentFailedEvent = {
      eventId: generateId(),
      eventType: 'PaymentFailed',
      timestamp: getCurrentTimestamp(),
      data: {
        paymentId,
        orderId,
        amount,
        reason,
        failedAt: getCurrentTimestamp(),
      },
    };

    await this.kafkaProducer.sendEvent(KAFKA_TOPICS.PAYMENT_EVENTS, event, orderId);
    this.logger.info('PaymentFailed event published', { paymentId, orderId, reason });
  }
}
