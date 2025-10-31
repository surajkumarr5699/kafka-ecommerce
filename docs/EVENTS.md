# Kafka Events

Event specifications and flow for inter-service communication.

## Topics

| Topic | Producers | Consumers |
|-------|-----------|-----------|
| order-events | Order Service | Payment Service, Stock Service |
| payment-events | Payment Service | Notification Service |
| stock-events | Stock Service | Notification Service |

## Event Structure

All events follow this structure:

```typescript
{
  eventId: string,
  eventType: string,
  timestamp: string,
  data: object
}
```

## Order Events

### OrderCreated

**Topic**: `order-events`  
**Producer**: Order Service  
**Consumers**: Payment Service, Stock Service

```json
{
  "eventId": "evt-123",
  "eventType": "OrderCreated",
  "timestamp": "2024-01-01T00:00:00Z",
  "data": {
    "orderId": "order-123",
    "customerId": "user-123",
    "customerEmail": "user@example.com",
    "items": [
      {
        "productId": "prod-001",
        "productName": "Laptop",
        "quantity": 1,
        "price": 999.99
      }
    ],
    "totalAmount": 999.99
  }
}
```

### OrderUpdated

**Topic**: `order-events`  
**Producer**: Order Service

```json
{
  "eventId": "evt-124",
  "eventType": "OrderUpdated",
  "timestamp": "2024-01-01T00:00:00Z",
  "data": {
    "orderId": "order-123",
    "status": "CONFIRMED",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

## Payment Events

### PaymentProcessed

**Topic**: `payment-events`  
**Producer**: Payment Service  
**Consumers**: Notification Service

```json
{
  "eventId": "evt-125",
  "eventType": "PaymentProcessed",
  "timestamp": "2024-01-01T00:00:00Z",
  "data": {
    "paymentId": "pay-123",
    "orderId": "order-123",
    "amount": 999.99,
    "transactionId": "txn-123",
    "processedAt": "2024-01-01T00:00:00Z"
  }
}
```

### PaymentFailed

**Topic**: `payment-events`  
**Producer**: Payment Service  
**Consumers**: Notification Service

```json
{
  "eventId": "evt-126",
  "eventType": "PaymentFailed",
  "timestamp": "2024-01-01T00:00:00Z",
  "data": {
    "paymentId": "pay-123",
    "orderId": "order-123",
    "amount": 999.99,
    "reason": "Insufficient funds"
  }
}
```

## Stock Events

### StockReserved

**Topic**: `stock-events`  
**Producer**: Stock Service  
**Consumers**: Notification Service

```json
{
  "eventId": "evt-127",
  "eventType": "StockReserved",
  "timestamp": "2024-01-01T00:00:00Z",
  "data": {
    "reservationId": "res-123",
    "orderId": "order-123",
    "items": [
      {
        "productId": "prod-001",
        "quantity": 1
      }
    ],
    "reservedAt": "2024-01-01T00:00:00Z"
  }
}
```

### StockReservationFailed

**Topic**: `stock-events`  
**Producer**: Stock Service  
**Consumers**: Notification Service

```json
{
  "eventId": "evt-128",
  "eventType": "StockReservationFailed",
  "timestamp": "2024-01-01T00:00:00Z",
  "data": {
    "orderId": "order-123",
    "unavailableItems": [
      {
        "productId": "prod-001",
        "requestedQuantity": 10,
        "availableQuantity": 5
      }
    ],
    "reason": "Insufficient stock"
  }
}
```

## Event Flow

### Successful Order Flow

```
1. OrderCreated
   ↓
2. PaymentProcessed + StockReserved
   ↓
3. Notifications sent
```

### Failed Payment Flow

```
1. OrderCreated
   ↓
2. PaymentFailed
   ↓
3. Notification sent
```

### Failed Stock Reservation Flow

```
1. OrderCreated
   ↓
2. StockReservationFailed
   ↓
3. Notification sent
```

## Idempotency

All event handlers are idempotent:
- Check if event already processed
- Use unique IDs to prevent duplicates
- Safe to replay events

## Error Handling

- Failed events go to dead letter queue
- Retry mechanism with exponential backoff
- Manual intervention for persistent failures
