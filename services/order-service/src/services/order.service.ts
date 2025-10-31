import { OrderRepository, CreateOrderDto } from '../repositories/order.repository';
import { IOrder } from '../models/order.model';
import {
  Logger,
  KafkaProducerWrapper,
  OrderCreatedEvent,
  OrderUpdatedEvent,
  generateId,
  getCurrentTimestamp,
  KAFKA_TOPICS,
  NotFoundError,
  BadRequestError,
} from '@ecommerce/common';


export class OrderService {
  private repository: OrderRepository;
  private logger: Logger;
  private kafkaProducer: KafkaProducerWrapper;

  constructor(logger: Logger, kafkaProducer: KafkaProducerWrapper) {
    this.repository = new OrderRepository(logger);
    this.logger = logger;
    this.kafkaProducer = kafkaProducer;
  }

  async createOrder(dto: CreateOrderDto): Promise<IOrder> {
    try {
      // Validate items
      if (!dto.items || dto.items.length === 0) {
        throw new BadRequestError('Order must contain at least one item');
      }

      // Calculate total amount
      const totalAmount = dto.items.reduce((sum, item) => {
        return sum + item.price * item.quantity;
      }, 0);

      // Create order with items
      const order = await this.repository.create({
        customerId: dto.customerId,
        customerEmail: dto.customerEmail,
        totalAmount,
        items: dto.items,
      });

      this.logger.info('Order created successfully', { orderId: order._id });

      // Publish OrderCreated event to Kafka
      await this.publishOrderCreatedEvent(order);

      return order;
    } catch (error) {
      this.logger.error('Failed to create order', { error });
      throw error;
    }
  }

  async getOrderById(id: string): Promise<IOrder> {
    const order = await this.repository.findById(id);
    if (!order) {
      throw new NotFoundError(`Order with ID ${id} not found`);
    }
    return order;
  }

  async getAllOrders(page: number = 1, limit: number = 10): Promise<{ orders: IOrder[]; total: number }> {
    return await this.repository.findAll(page, limit);
  }

  async getOrdersByCustomerId(customerId: string): Promise<IOrder[]> {
    return await this.repository.findByCustomerId(customerId);
  }

  async updateOrderStatus(id: string, status: string): Promise<IOrder> {
    const order = await this.repository.updateStatus(id, status);
    if (!order) {
      throw new NotFoundError(`Order with ID ${id} not found`);
    }

    this.logger.info('Order status updated', { orderId: id, status });

    // Publish OrderUpdated event
    await this.publishOrderUpdatedEvent(order);

    return order;
  }

  async cancelOrder(id: string): Promise<IOrder> {
    return await this.updateOrderStatus(id, 'CANCELLED');
  }

  private async publishOrderCreatedEvent(order: IOrder): Promise<void> {
    const event: OrderCreatedEvent = {
      eventId: generateId(),
      eventType: 'OrderCreated',
      timestamp: getCurrentTimestamp(),
      data: {
        orderId: (order._id as any).toString(),
        customerId: order.customerId,
        customerEmail: order.customerEmail,
        items: order.items.map(item => ({
          productId: item.productId,
          productName: item.productName,
          quantity: item.quantity,
          price: Number(item.price),
        })),
        totalAmount: Number(order.totalAmount),
        status: order.status as any,
        createdAt: order.createdAt.toISOString(),
      },
    };

    await this.kafkaProducer.sendEvent(KAFKA_TOPICS.ORDER_EVENTS, event, (order._id as any).toString());
    this.logger.info('OrderCreated event published', { orderId: order._id });
  }

  private async publishOrderUpdatedEvent(order: IOrder): Promise<void> {
    const event: OrderUpdatedEvent = {
      eventId: generateId(),
      eventType: 'OrderUpdated',
      timestamp: getCurrentTimestamp(),
      data: {
        orderId: (order._id as any).toString(),
        status: order.status as any,
        updatedAt: order.updatedAt.toISOString(),
      },
    };

    await this.kafkaProducer.sendEvent(KAFKA_TOPICS.ORDER_EVENTS, event, (order._id as any).toString());
    this.logger.info('OrderUpdated event published', { orderId: order._id });
  }
}
