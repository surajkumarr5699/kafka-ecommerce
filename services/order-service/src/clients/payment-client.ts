import { Logger } from '@ecommerce/common';
import { HttpClient } from './http-client';

export interface PaymentInfo {
  id: string;
  orderId: string;
  amount: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  transactionId?: string;
  paymentMethod?: string;
  failureReason?: string;
  createdAt: string;
  processedAt?: string;
}

export class PaymentClient {
  private httpClient: HttpClient;
  private logger: Logger;

  constructor(baseURL: string, logger: Logger) {
    this.logger = logger;
    this.httpClient = new HttpClient({ baseURL }, logger);
  }

  async getPaymentByOrderId(orderId: string): Promise<PaymentInfo | null> {
    this.logger.debug('Fetching payment info', { orderId });
    
    try {
      const payment = await this.httpClient.get<PaymentInfo>(`/payments/order/${orderId}`);
      
      if (payment) {
        this.logger.info('Payment info retrieved', { orderId, paymentId: payment.id });
      } else {
        this.logger.debug('No payment found for order', { orderId });
      }
      
      return payment;
    } catch (error) {
      this.logger.error('Failed to fetch payment info', { orderId, error });
      return null;
    }
  }

  async getPaymentById(paymentId: string): Promise<PaymentInfo | null> {
    this.logger.debug('Fetching payment by ID', { paymentId });
    
    try {
      const payment = await this.httpClient.get<PaymentInfo>(`/payments/${paymentId}`);
      return payment;
    } catch (error) {
      this.logger.error('Failed to fetch payment', { paymentId, error });
      return null;
    }
  }
}
