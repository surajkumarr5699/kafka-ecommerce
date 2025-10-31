# Database Schema

MongoDB collections and their relationships.

## Collections Overview

| Service | Database | Collections |
|---------|----------|-------------|
| Order | order_db | orders |
| Payment | payment_db | payments |
| Stock | stock_db | inventory, reservations |

## Orders Collection (order_db)

```javascript
{
  _id: ObjectId,
  customerId: String,
  customerEmail: String,
  items: [{
    productId: String,
    productName: String,
    quantity: Number,
    price: Number
  }],
  totalAmount: Number,
  status: String, // PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED
  paymentId: String, // Reference to payment
  stockReservationIds: [String], // References to reservations
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `customerId` + `createdAt`
- `status` + `createdAt`

## Payments Collection (payment_db)

```javascript
{
  _id: ObjectId,
  orderId: String, // Reference to Order._id
  customerId: String,
  customerEmail: String,
  amount: Number,
  status: String, // PENDING, PROCESSING, COMPLETED, FAILED, REFUNDED
  paymentMethod: String,
  transactionId: String,
  failureReason: String,
  processedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `orderId` (unique)
- `status`

## Inventory Collection (stock_db)

```javascript
{
  _id: ObjectId,
  productId: String, // Unique product identifier
  productName: String,
  availableQuantity: Number, // Decreases when order is placed
  reservedQuantity: Number, // Increases when order is placed
  totalQuantity: Number,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `productId` (unique)

## Reservations Collection (stock_db)

```javascript
{
  _id: ObjectId,
  orderId: String, // Reference to Order._id
  productId: String, // Reference to Inventory.productId
  quantity: Number,
  status: String, // PENDING, RESERVED, RELEASED, CONFIRMED, FAILED
  expiresAt: Date,
  failureReason: String,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `orderId`
- `productId`
- `status`

## Relationships

### Order → Payment (1:1)
- Order.paymentId → Payment._id
- Payment.orderId → Order._id

### Order → Reservations (1:N)
- Order.stockReservationIds → Reservation._id[]
- Reservation.orderId → Order._id

### Inventory → Reservations (1:N)
- Reservation.productId → Inventory.productId

## Data Flow Example

```
1. Create Order
   orders: { _id: "order-1", items: [{productId: "prod-1", quantity: 2}] }

2. Process Payment
   payments: { _id: "pay-1", orderId: "order-1", status: "COMPLETED" }

3. Reserve Stock
   inventory: { productId: "prod-1", availableQuantity: 98, reservedQuantity: 2 }
   reservations: { _id: "res-1", orderId: "order-1", productId: "prod-1", quantity: 2 }

4. Update Order
   orders: { _id: "order-1", paymentId: "pay-1", stockReservationIds: ["res-1"] }
```
