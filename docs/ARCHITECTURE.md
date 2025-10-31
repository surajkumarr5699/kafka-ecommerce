# Architecture

System architecture and design patterns for the E-Commerce Microservices Platform.

## System Overview

The platform follows a microservices architecture with event-driven communication via Apache Kafka.

## Architecture Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                         Client Layer                         │
└───────────────────────────┬──────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                    Order Service (3001)                      │
│  - REST API                                                  │
│  - Order Management                                          │
│  - MongoDB: order_db                                         │
└───────────────────────────┬──────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                      Apache Kafka                            │
│  Topics: order-events, payment-events, stock-events          │
└──────┬────────────────────┬────────────────────┬─────────────┘
       │                    │                    │
       ▼                    ▼                    ▼
┌─────────────┐      ┌──────────────┐    ┌─────────────────┐
│  Payment    │      │    Stock     │    │  Notification   │
│  Service    │      │   Service    │    │    Service      │
│  (3002)     │      │   (3003)     │    │    (3004)       │
│             │      │              │    │                 │
│ MongoDB:    │      │  MongoDB:    │    │  No Database    │
│ payment_db  │      │  stock_db    │    │                 │
└─────────────┘      └──────────────┘    └─────────────────┘
```

## Design Patterns

### 1. Microservices Architecture
- **Independent Services**: Each service is self-contained
- **Single Responsibility**: Each service handles one domain
- **Independent Deployment**: Services can be deployed separately
- **Technology Diversity**: Each service can use different tech stack

### 2. Event-Driven Architecture
- **Asynchronous Communication**: Services communicate via events
- **Loose Coupling**: Services don't directly depend on each other
- **Scalability**: Easy to scale individual services
- **Resilience**: Failures in one service don't affect others

### 3. CQRS (Command Query Responsibility Segregation)
- **Command**: Write operations (create, update, delete)
- **Query**: Read operations (get, list)
- **Separation**: Different models for reads and writes

### 4. Saga Pattern
- **Distributed Transactions**: Manage transactions across services
- **Compensating Actions**: Rollback on failures
- **Event Choreography**: Services react to events

### 5. Repository Pattern
- **Data Access Layer**: Abstracts database operations
- **Testability**: Easy to mock for testing
- **Flexibility**: Easy to switch databases

## Service Responsibilities

### Order Service
**Domain**: Order Management

**Responsibilities**:
- Create and manage orders
- Validate order data
- Publish order events
- Track order status
- Provide order history

**Database**: order_db (MongoDB)

**Events Published**:
- `OrderCreated`
- `OrderUpdated`
- `OrderCancelled`

### Payment Service
**Domain**: Payment Processing

**Responsibilities**:
- Process payments
- Simulate payment gateway
- Track payment status
- Handle payment failures
- Publish payment events

**Database**: payment_db (MongoDB)

**Events Consumed**:
- `OrderCreated`

**Events Published**:
- `PaymentProcessed`
- `PaymentFailed`

### Stock Service
**Domain**: Inventory Management

**Responsibilities**:
- Manage inventory
- Reserve stock for orders
- Update stock quantities
- Track reservations
- Handle stock shortages

**Database**: stock_db (MongoDB)

**Events Consumed**:
- `OrderCreated`

**Events Published**:
- `StockReserved`
- `StockReservationFailed`

### Notification Service
**Domain**: Notifications

**Responsibilities**:
- Send email notifications
- Handle payment notifications
- Handle stock notifications
- Format notification messages

**Database**: None

**Events Consumed**:
- `PaymentProcessed`
- `PaymentFailed`
- `StockReserved`
- `StockReservationFailed`

## Data Flow

### Order Creation Flow

```
1. Client → POST /api/v1/orders
   ↓
2. Order Service
   - Validates request
   - Saves order to MongoDB
   - Publishes OrderCreated event
   ↓
3. Kafka → order-events topic
   ↓
4. Payment Service (consumes event)
   - Creates payment record
   - Processes payment
   - Updates payment status
   - Publishes PaymentProcessed event
   ↓
5. Stock Service (consumes event)
   - Checks inventory
   - Reserves stock (updates quantities)
   - Creates reservation record
   - Publishes StockReserved event
   ↓
6. Notification Service (consumes events)
   - Sends payment confirmation email
   - Sends stock reservation email
```

### Inventory Update Flow

```
Order Created
   ↓
Stock Service receives event
   ↓
Check inventory availability
   ↓
Update Inventory Collection:
   - availableQuantity -= order.quantity
   - reservedQuantity += order.quantity
   ↓
Create Reservation Record
   ↓
Publish StockReserved event
```

## Communication Patterns

### Synchronous (HTTP/REST)
- Client → Order Service
- Used for: CRUD operations

### Asynchronous (Kafka Events)
- Service → Service
- Used for: Inter-service communication

## Scalability

### Horizontal Scaling
- Add more instances of any service
- Kafka handles load balancing
- MongoDB supports sharding

### Vertical Scaling
- Increase resources per service
- Optimize queries
- Add caching layer

## Resilience

### Fault Tolerance
- Services continue if others fail
- Kafka retries failed messages
- Dead letter queues for failed events

### Idempotency
- Events can be processed multiple times safely
- Duplicate detection in event handlers
- Unique constraints in databases

### Circuit Breaker
- Prevent cascading failures
- Fallback mechanisms
- Health checks

## Security

### Current Implementation
- No authentication (development only)
- No authorization
- No encryption

### Production Recommendations
- JWT authentication
- API Gateway with rate limiting
- SSL/TLS encryption
- MongoDB authentication
- Kafka SASL/SSL
- Input validation
- SQL injection prevention

## Monitoring & Observability

### Logging
- Structured logging with Pino
- Correlation IDs for tracing
- Log aggregation (ELK stack recommended)

### Metrics
- Service health endpoints
- Response times
- Error rates
- Kafka lag

### Tracing
- Distributed tracing (Jaeger recommended)
- Request flow visualization
- Performance bottlenecks

## Technology Decisions

### Why MongoDB?
- Flexible schema
- Horizontal scalability
- JSON-like documents
- Good for microservices

### Why Kafka?
- High throughput
- Durability
- Scalability
- Event sourcing support

### Why TypeScript?
- Type safety
- Better IDE support
- Fewer runtime errors
- Modern JavaScript features

### Why Express?
- Lightweight
- Flexible
- Large ecosystem
- Easy to learn
