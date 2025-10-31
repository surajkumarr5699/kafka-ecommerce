import { PaymentModel, IPayment } from '../models/payment.model';
import { Logger } from '@ecommerce/common';

export class PaymentRepository {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  async create(paymentData: Partial<IPayment>): Promise<IPayment> {
    const payment = new PaymentModel(paymentData);
    return await payment.save();
  }

  async findById(id: string): Promise<IPayment | null> {
    return await PaymentModel.findById(id);
  }

  async findByOrderId(orderId: string): Promise<IPayment | null> {
    return await PaymentModel.findOne({ orderId });
  }

  async findByTransactionId(transactionId: string): Promise<IPayment | null> {
    return await PaymentModel.findOne({ transactionId });
  }

  async updateStatus(
    id: string,
    status: string,
    additionalData?: Partial<IPayment>
  ): Promise<IPayment | null> {
    return await PaymentModel.findByIdAndUpdate(
      id,
      {
        status,
        ...additionalData,
        processedAt: new Date(),
      },
      { new: true }
    );
  }

  async findByStatus(status: string): Promise<IPayment[]> {
    return await PaymentModel.find({ status });
  }

  async findAll(limit: number = 100, offset: number = 0): Promise<IPayment[]> {
    return await PaymentModel.find()
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit);
  }
}
