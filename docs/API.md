# API Reference

Complete API documentation for all microservices.

## Base URLs

- **Order Service**: `http://localhost:3001`
- **Payment Service**: `http://localhost:3002`
- **Stock Service**: `http://localhost:3003`
- **Notification Service**: `http://localhost:3004` (No HTTP endpoints)

## Swagger Documentation

Interactive API documentation available at:
```
http://localhost:3001/api-docs
```

## Order Service API

### Create Order

**POST** `/api/v1/orders`

Creates a new order and triggers payment and stock reservation.

**Request Body:**
```json
{
  "customerId": "string",
  "customerEmail": "string",
  "items": [
    {
      "productId": "string",
      "productName": "string",
      "quantity": number,
      "price": number
    }
  ]
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "_id": "string",
    "customerId": "string",
    "customerEmail": "string",
    "items": [...],
    "totalAmount": number,
    "status": "PENDING",
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  },
  "timestamp": "ISO8601"
}
```

### Get All Orders

**GET** `/api/v1/orders?page=1&limit=10`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "orders": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### Get Order by ID

**GET** `/api/v1/orders/:id`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "_id": "string",
    "customerId": "string",
    ...
  }
}
```

### Get Customer Orders

**GET** `/api/v1/orders/customer/:customerId`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [...]
}
```

### Update Order Status

**PATCH** `/api/v1/orders/:id/status`

**Request Body:**
```json
{
  "status": "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED"
}
```

**Response:** `200 OK`

### Cancel Order

**POST** `/api/v1/orders/:id/cancel`

**Response:** `200 OK`

## Stock Service API

### Get All Inventory

**GET** `/api/v1/inventory`

**Response:** `200 OK`
```json
[
  {
    "_id": "string",
    "productId": "string",
    "productName": "string",
    "availableQuantity": number,
    "reservedQuantity": number,
    "totalQuantity": number,
    "createdAt": "ISO8601",
    "updatedAt": "ISO8601"
  }
]
```

### Get Product Inventory

**GET** `/api/v1/inventory/:productId`

**Response:** `200 OK`
```json
{
  "_id": "string",
  "productId": "string",
  "productName": "string",
  "availableQuantity": number,
  "reservedQuantity": number,
  "totalQuantity": number
}
```

## Payment Service API

### Health Check

**GET** `/health`

**Response:** `200 OK`
```json
{
  "status": "healthy",
  "service": "payment-service"
}
```

*Note: Payment Service processes payments automatically via Kafka events. No direct HTTP endpoints for payment creation.*

## Common Response Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 404 | Not Found |
| 500 | Internal Server Error |

## Error Response Format

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE"
  },
  "timestamp": "ISO8601"
}
```

## Rate Limiting

Currently no rate limiting implemented. Recommended for production:
- 100 requests per minute per IP
- 1000 requests per hour per API key

## Authentication

Currently no authentication implemented. Recommended for production:
- JWT tokens
- API keys
- OAuth 2.0

## Examples

### Complete Order Flow

```bash
# 1. Create Order
curl -X POST http://localhost:3001/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "user-123",
    "customerEmail": "user@example.com",
    "items": [{
      "productId": "prod-001",
      "productName": "Laptop",
      "quantity": 1,
      "price": 999.99
    }]
  }'

# 2. Check Inventory (see stock decreased)
curl http://localhost:3003/api/v1/inventory/prod-001

# 3. Get Order Status
curl http://localhost:3001/api/v1/orders/{order_id}

# 4. Update Order Status
curl -X PATCH http://localhost:3001/api/v1/orders/{order_id}/status \
  -H "Content-Type: application/json" \
  -d '{"status":"CONFIRMED"}'
```
