import {
  Logger,
  KafkaProducerWrapper,
  OrderCreatedEvent,
  StockReservedEvent,
  StockReservationFailedEvent,
  generateId,
  getCurrentTimestamp,
  KAFKA_TOPICS,
} from '@ecommerce/common';
import { InventoryRepository } from '../repositories/inventory.repository';
import { StockReservationRepository } from '../repositories/stock-reservation.repository';
// ReservationStatus is now a string type in MongoDB model

export class StockService {
  private logger: Logger;
  private kafkaProducer: KafkaProducerWrapper;
  private inventoryRepository: InventoryRepository;
  private reservationRepository: StockReservationRepository;

  constructor(
    logger: Logger,
    kafkaProducer: KafkaProducerWrapper,
    inventoryRepository: InventoryRepository,
    reservationRepository: StockReservationRepository
  ) {
    this.logger = logger;
    this.kafkaProducer = kafkaProducer;
    this.inventoryRepository = inventoryRepository;
    this.reservationRepository = reservationRepository;
  }

  async processStockReservation(orderEvent: OrderCreatedEvent): Promise<void> {
    const { orderId, items } = orderEvent.data;

    this.logger.info('Processing stock reservation', { orderId, itemCount: items.length });

    try {
      // Check if reservation already exists (idempotency)
      const existingReservation = await this.reservationRepository.findByOrderId(orderId);
      if (existingReservation) {
        this.logger.info('Stock reservation already processed', { orderId });
        return;
      }

      // Check stock availability for all items
      const unavailableItems = [];
      
      for (const item of items) {
        const inventory = await this.inventoryRepository.findByProductId(item.productId);
        const availableStock = inventory?.availableQuantity || 0;
        
        if (!inventory || availableStock < item.quantity) {
          unavailableItems.push({
            productId: item.productId,
            requestedQuantity: item.quantity,
            availableQuantity: availableStock,
          });
        }
      }

      // If any items are unavailable, publish failure event
      if (unavailableItems.length > 0) {
        this.logger.warn('Insufficient stock for order', { orderId, unavailableItems });
        
        // Create failed reservation records
        for (const item of items) {
          await this.reservationRepository.create({
            orderId,
            productId: item.productId,
            quantity: item.quantity,
            status: 'FAILED',
            failureReason: 'Insufficient stock',
          });
        }
        
        await this.publishStockReservationFailedEvent(orderId, unavailableItems);
        return;
      }

      // Reserve stock in database
      for (const item of items) {
        const success = await this.inventoryRepository.reserveStock(item.productId, item.quantity);
        
        if (!success) {
          throw new Error(`Failed to reserve stock for product ${item.productId}`);
        }
        
        // Create reservation record
        await this.reservationRepository.create({
          orderId,
          productId: item.productId,
          quantity: item.quantity,
          status: 'RESERVED',
          expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
        });
        
        this.logger.debug('Stock reserved in database', {
          productId: item.productId,
          quantity: item.quantity,
        });
      }

      // Publish success event
      await this.publishStockReservedEvent(orderId, items);
      
    } catch (error) {
      this.logger.error('Error processing stock reservation', { orderId, error });
      
      // Publish failure event on error
      await this.publishStockReservationFailedEvent(orderId, [{
        productId: 'unknown',
        requestedQuantity: 0,
        availableQuantity: 0,
      }], 'Internal error during stock reservation');
    }
  }

  private async publishStockReservedEvent(
    orderId: string,
    items: Array<{ productId: string; productName: string; quantity: number; price: number }>
  ): Promise<void> {
    const event: StockReservedEvent = {
      eventId: generateId(),
      eventType: 'StockReserved',
      timestamp: getCurrentTimestamp(),
      data: {
        reservationId: generateId(),
        orderId,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        reservedAt: getCurrentTimestamp(),
      },
    };

    await this.kafkaProducer.sendEvent(KAFKA_TOPICS.STOCK_EVENTS, event, orderId);
    this.logger.info('StockReserved event published', { orderId, itemCount: items.length });
  }

  private async publishStockReservationFailedEvent(
    orderId: string,
    unavailableItems: Array<{
      productId: string;
      requestedQuantity: number;
      availableQuantity: number;
    }>,
    customReason?: string
  ): Promise<void> {
    const event: StockReservationFailedEvent = {
      eventId: generateId(),
      eventType: 'StockReservationFailed',
      timestamp: getCurrentTimestamp(),
      data: {
        orderId,
        reason: customReason || 'Insufficient stock for one or more items',
        unavailableItems,
        failedAt: getCurrentTimestamp(),
      },
    };

    await this.kafkaProducer.sendEvent(KAFKA_TOPICS.STOCK_EVENTS, event, orderId);
    this.logger.info('StockReservationFailed event published', { 
      orderId, 
      unavailableItemCount: unavailableItems.length 
    });
  }

  // Utility method to check current stock levels
  async getCurrentStock(productId: string): Promise<number> {
    const inventory = await this.inventoryRepository.findByProductId(productId);
    return inventory?.availableQuantity || 0;
  }

  // Utility method to add stock (for restocking)
  async addStock(productId: string, quantity: number): Promise<void> {
    const inventory = await this.inventoryRepository.addStock(productId, quantity);
    if (inventory) {
      this.logger.info('Stock added', { 
        productId, 
        quantity, 
        newAvailableStock: inventory.availableQuantity 
      });
    } else {
      this.logger.warn('Product not found for stock addition', { productId });
    }
  }
}
