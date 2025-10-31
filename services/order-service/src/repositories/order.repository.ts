import { OrderModel, IOrder } from '../models/order.model';
import { Logger } from '@ecommerce/common';

export interface CreateOrderDto {
  customerId: string;
  customerEmail: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
}

export class OrderRepository {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  async create(orderData: CreateOrderDto): Promise<IOrder> {
    try {
      const order = new OrderModel(orderData);
      return await order.save();
    } catch (error) {
      this.logger.error('Error creating order', { error });
      throw error;
    }
  }

  async findById(id: string): Promise<IOrder | null> {
    try {
      return await OrderModel.findById(id);
    } catch (error) {
      this.logger.error('Error finding order by ID', { id, error });
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ orders: IOrder[], total: number }> {
    try {
      const skip = (page - 1) * limit;
      const [orders, total] = await Promise.all([
        OrderModel.find()
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        OrderModel.countDocuments()
      ]);
      return { orders, total };
    } catch (error) {
      this.logger.error('Error finding all orders', { error });
      throw error;
    }
  }

  async findByCustomerId(customerId: string): Promise<IOrder[]> {
    try {
      return await OrderModel.find({ customerId })
        .sort({ createdAt: -1 });
    } catch (error) {
      this.logger.error('Error finding orders by customer', { customerId, error });
      throw error;
    }
  }

  async updateStatus(id: string, status: string): Promise<IOrder | null> {
    try {
      return await OrderModel.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );
    } catch (error) {
      this.logger.error('Error updating order status', { id, status, error });
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await OrderModel.findByIdAndDelete(id);
      return result !== null;
    } catch (error) {
      this.logger.error('Error deleting order', { id, error });
      throw error;
    }
  }
}
