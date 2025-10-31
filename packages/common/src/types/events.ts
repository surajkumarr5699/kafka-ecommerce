import { z } from 'zod';

// ============================================================================
// Order Events
// ============================================================================

export const OrderItemSchema = z.object({
  productId: z.string().uuid(),
  productName: z.string(),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
});

export const OrderCreatedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventType: z.literal('OrderCreated'),
  timestamp: z.string().datetime(),
  data: z.object({
    orderId: z.string().uuid(),
    customerId: z.string().uuid(),
    customerEmail: z.string().email(),
    items: z.array(OrderItemSchema),
    totalAmount: z.number().positive(),
    status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED']),
    createdAt: z.string().datetime(),
  }),
});

export const OrderUpdatedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventType: z.literal('OrderUpdated'),
  timestamp: z.string().datetime(),
  data: z.object({
    orderId: z.string().uuid(),
    status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED']),
    updatedAt: z.string().datetime(),
  }),
});

// ============================================================================
// Payment Events
// ============================================================================

export const PaymentProcessedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventType: z.literal('PaymentProcessed'),
  timestamp: z.string().datetime(),
  data: z.object({
    paymentId: z.string().uuid(),
    orderId: z.string().uuid(),
    amount: z.number().positive(),
    status: z.enum(['SUCCESS', 'FAILED', 'PENDING']),
    paymentMethod: z.string(),
    transactionId: z.string().optional(),
    processedAt: z.string().datetime(),
  }),
});

export const PaymentFailedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventType: z.literal('PaymentFailed'),
  timestamp: z.string().datetime(),
  data: z.object({
    paymentId: z.string().uuid(),
    orderId: z.string().uuid(),
    amount: z.number().positive(),
    reason: z.string(),
    failedAt: z.string().datetime(),
  }),
});

// ============================================================================
// Stock Events
// ============================================================================

export const StockReservedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventType: z.literal('StockReserved'),
  timestamp: z.string().datetime(),
  data: z.object({
    reservationId: z.string().uuid(),
    orderId: z.string().uuid(),
    items: z.array(z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().positive(),
    })),
    reservedAt: z.string().datetime(),
  }),
});

export const StockReservationFailedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventType: z.literal('StockReservationFailed'),
  timestamp: z.string().datetime(),
  data: z.object({
    orderId: z.string().uuid(),
    reason: z.string(),
    unavailableItems: z.array(z.object({
      productId: z.string().uuid(),
      requestedQuantity: z.number().int().positive(),
      availableQuantity: z.number().int().nonnegative(),
    })),
    failedAt: z.string().datetime(),
  }),
});

export const StockUpdatedEventSchema = z.object({
  eventId: z.string().uuid(),
  eventType: z.literal('StockUpdated'),
  timestamp: z.string().datetime(),
  data: z.object({
    productId: z.string().uuid(),
    previousQuantity: z.number().int().nonnegative(),
    newQuantity: z.number().int().nonnegative(),
    updatedAt: z.string().datetime(),
  }),
});

// ============================================================================
// Notification Events
// ============================================================================

export const NotificationSentEventSchema = z.object({
  eventId: z.string().uuid(),
  eventType: z.literal('NotificationSent'),
  timestamp: z.string().datetime(),
  data: z.object({
    notificationId: z.string().uuid(),
    recipientEmail: z.string().email(),
    type: z.enum(['ORDER_CONFIRMATION', 'PAYMENT_SUCCESS', 'PAYMENT_FAILED', 'STOCK_UNAVAILABLE', 'ORDER_COMPLETED']),
    sentAt: z.string().datetime(),
  }),
});

// ============================================================================
// Type Exports
// ============================================================================

export type OrderItem = z.infer<typeof OrderItemSchema>;
export type OrderCreatedEvent = z.infer<typeof OrderCreatedEventSchema>;
export type OrderUpdatedEvent = z.infer<typeof OrderUpdatedEventSchema>;
export type PaymentProcessedEvent = z.infer<typeof PaymentProcessedEventSchema>;
export type PaymentFailedEvent = z.infer<typeof PaymentFailedEventSchema>;
export type StockReservedEvent = z.infer<typeof StockReservedEventSchema>;
export type StockReservationFailedEvent = z.infer<typeof StockReservationFailedEventSchema>;
export type StockUpdatedEvent = z.infer<typeof StockUpdatedEventSchema>;
export type NotificationSentEvent = z.infer<typeof NotificationSentEventSchema>;

// Union type for all events
export type DomainEvent =
  | OrderCreatedEvent
  | OrderUpdatedEvent
  | PaymentProcessedEvent
  | PaymentFailedEvent
  | StockReservedEvent
  | StockReservationFailedEvent
  | StockUpdatedEvent
  | NotificationSentEvent;
