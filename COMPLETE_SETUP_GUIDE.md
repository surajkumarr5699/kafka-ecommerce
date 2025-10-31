# 🛒 Complete E-Commerce Platform Setup Guide

Full setup guide for the microservices e-commerce platform with frontend and backend.

## 📋 Overview

This platform consists of:
- **Backend**: 4 microservices (Order, Payment, Stock, Notification)
- **Frontend**: Next.js application with admin panel and user interface
- **Infrastructure**: MongoDB, Apache Kafka, Zookeeper

## 🚀 Quick Start (Everything)

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- Git

### Complete Setup

```bash
# 1. Start backend services (MongoDB, Kafka, Microservices)
docker-compose up -d

# 2. Wait for services to be ready (30-60 seconds)
docker-compose logs -f

# 3. Verify backend health
curl http://localhost:3001/health  # Order Service
curl http://localhost:3002/health  # Payment Service
curl http://localhost:3003/health  # Stock Service

# 4. Start frontend
cd frontend
npm install
npm run dev

# 5. Access the application
# Frontend: http://localhost:3000
# Swagger API Docs: http://localhost:3001/api-docs
```

## 📦 What's Included

### Backend Services

| Service | Port | Database | Purpose |
|---------|------|----------|---------|
| Order Service | 3001 | order_db | Order management |
| Payment Service | 3002 | payment_db | Payment processing |
| Stock Service | 3003 | stock_db | Inventory management |
| Notification Service | 3004 | - | Email notifications |

### Frontend Application

| Route | Description |
|-------|-------------|
| `/` | Home page |
| `/login` | User login |
| `/register` | User registration |
| `/shop` | Product listing |
| `/cart` | Shopping cart |
| `/orders` | Order history |
| `/admin/login` | Admin login |
| `/admin/dashboard` | Admin dashboard |
| `/admin/inventory` | Inventory management |
| `/admin/orders` | Order management |

### Infrastructure

- **MongoDB**: Port 27017 (Database)
- **Kafka**: Port 9092 (Message broker)
- **Zookeeper**: Port 2181 (Kafka coordination)

## 🎯 Complete User Journey

### 1. Admin Setup (First Time)

```bash
# 1. Login as admin
# Navigate to: http://localhost:3000/admin/login
# Email: admin@example.com
# Password: admin123

# 2. Add products
# Navigate to: /admin/inventory
# Click "Add Product"

# Example products to add:
Product 1:
  - Product ID: laptop-001
  - Name: MacBook Pro 16"
  - Price: 2499.99
  - Quantity: 50
  - Category: Electronics
  - Description: Powerful laptop for professionals

Product 2:
  - Product ID: phone-001
  - Name: iPhone 15 Pro
  - Price: 999.99
  - Quantity: 100
  - Category: Electronics
  - Description: Latest smartphone

Product 3:
  - Product ID: headphones-001
  - Name: AirPods Pro
  - Price: 249.99
  - Quantity: 200
  - Category: Accessories
  - Description: Wireless earbuds
```

### 2. Customer Shopping

```bash
# 1. Register
# Navigate to: http://localhost:3000/register
# Name: John Doe
# Email: john@example.com
# Password: password123

# 2. Browse products
# Navigate to: /shop
# View available products

# 3. Add to cart
# Click "Add to Cart" on desired products

# 4. Checkout
# Navigate to: /cart
# Review items
# Click "Checkout"

# 5. Track order
# Navigate to: /orders
# View order status
```

### 3. Admin Order Processing

```bash
# 1. View orders
# Navigate to: /admin/orders

# 2. Process orders
# Click status update buttons:
#   PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED
```

## 🔄 Event Flow Example

When a customer places an order:

```
1. User clicks "Checkout" in frontend
   ↓
2. Frontend calls Order Service API
   POST /api/v1/orders
   ↓
3. Order Service saves order to MongoDB
   ↓
4. Order Service publishes "OrderCreated" event to Kafka
   ↓
5. Payment Service consumes event → Processes payment
   ↓
6. Stock Service consumes event → Updates inventory
   - Decreases availableQuantity
   - Increases reservedQuantity
   ↓
7. Notification Service consumes event → Sends email
   ↓
8. Frontend polls for order updates
```

## 🛠️ Development Workflow

### Backend Development

```bash
# Start infrastructure only
docker-compose up -d mongodb kafka zookeeper

# Run services locally
npm run dev

# Or run specific service
cd services/order-service
npm run dev
```

### Frontend Development

```bash
cd frontend
npm run dev

# Frontend will hot-reload on changes
```

### Full Stack Development

```bash
# Terminal 1: Backend
docker-compose up -d

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Logs
docker-compose logs -f
```

## 📊 Monitoring & Debugging

### Check Service Health

```bash
# All services
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:3003/health
curl http://localhost:3004/health

# MongoDB
docker exec -it kafka-ecommerce-mongodb-1 mongosh

# Kafka topics
docker exec -it kafka-ecommerce-kafka-1 kafka-topics --list --bootstrap-server localhost:9092
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f order-service
docker-compose logs -f frontend

# Last 100 lines
docker-compose logs --tail=100 order-service
```

### Database Inspection

```bash
# Connect to MongoDB
docker exec -it kafka-ecommerce-mongodb-1 mongosh -u admin -p admin123

# View databases
show dbs

# Use order database
use order_db

# View collections
show collections

# Query orders
db.orders.find().pretty()

# View inventory
use stock_db
db.inventory.find().pretty()
```

## 🐛 Common Issues & Solutions

### Issue: Services not starting

```bash
# Solution: Check Docker resources
docker system prune -a
docker-compose down -v
docker-compose up -d
```

### Issue: Frontend can't connect to backend

```bash
# Solution: Check environment variables
cd frontend
cat .env.local

# Should contain:
NEXT_PUBLIC_ORDER_SERVICE_URL=http://localhost:3001
NEXT_PUBLIC_STOCK_SERVICE_URL=http://localhost:3003
```

### Issue: Kafka connection errors

```bash
# Solution: Wait for Kafka to be ready
docker-compose logs kafka

# Look for: "Kafka Server started"
```

### Issue: TypeScript errors in frontend

```bash
# Solution: Install dependencies
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Issue: Port already in use

```bash
# Windows: Find and kill process
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change port in docker-compose.yml or package.json
```

## 🔐 Default Credentials

### Admin Access
- **Email**: admin@example.com
- **Password**: admin123 (any password works in mock auth)

### MongoDB
- **Username**: admin
- **Password**: admin123

### Test User
- **Email**: test@example.com
- **Password**: password123 (any password works in mock auth)

## 📈 Testing the Complete Flow

### End-to-End Test

```bash
# 1. Add inventory (Admin)
curl -X POST http://localhost:3003/api/v1/inventory \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "test-001",
    "productName": "Test Product",
    "availableQuantity": 100,
    "price": 99.99
  }'

# 2. Create order (User)
curl -X POST http://localhost:3001/api/v1/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "user-123",
    "customerEmail": "test@example.com",
    "items": [{
      "productId": "test-001",
      "productName": "Test Product",
      "quantity": 2,
      "price": 99.99
    }]
  }'

# 3. Check inventory updated
curl http://localhost:3003/api/v1/inventory/test-001

# Should show:
# availableQuantity: 98 (100 - 2)
# reservedQuantity: 2

# 4. View in frontend
# Navigate to http://localhost:3000/shop
# Product should show "98 in stock"
```

## 🚢 Production Deployment

### Docker Compose Production

```bash
# Build all services
docker-compose build

# Start in production mode
docker-compose -f docker-compose.yml up -d

# Scale services
docker-compose up -d --scale order-service=3
```

### Environment Configuration

Create production `.env` files for each service with:
- Production MongoDB URLs
- Production Kafka brokers
- Secure credentials
- API keys

## 📚 API Documentation

Access Swagger UI at: `http://localhost:3001/api-docs`

### Key Endpoints

**Orders**:
- `POST /api/v1/orders` - Create order
- `GET /api/v1/orders` - List orders
- `GET /api/v1/orders/:id` - Get order
- `PATCH /api/v1/orders/:id/status` - Update status
- `POST /api/v1/orders/:id/cancel` - Cancel order

**Inventory**:
- `GET /api/v1/inventory` - List inventory
- `GET /api/v1/inventory/:productId` - Get product

## 🎓 Learning Resources

- [Microservices Architecture](docs/ARCHITECTURE.md)
- [Kafka Events](docs/EVENTS.md)
- [Database Schema](docs/DATABASE.md)
- [API Reference](docs/API.md)
- [Frontend Setup](FRONTEND_SETUP.md)

## ✅ Final Checklist

Before going live:

- [ ] All services health checks passing
- [ ] Frontend connects to backend
- [ ] Can create orders successfully
- [ ] Inventory updates automatically
- [ ] Admin panel accessible
- [ ] User registration works
- [ ] Shopping cart persists
- [ ] Order tracking functional
- [ ] Kafka events flowing
- [ ] MongoDB data persisting

## 🎉 Success!

Your complete e-commerce platform is now running with:
- ✅ Microservices backend
- ✅ Event-driven architecture
- ✅ Modern React frontend
- ✅ Admin management panel
- ✅ User shopping interface
- ✅ Real-time inventory updates
- ✅ Order tracking system

**Access Points**:
- Frontend: http://localhost:3000
- API Docs: http://localhost:3001/api-docs
- Order Service: http://localhost:3001
- Stock Service: http://localhost:3003

Happy coding! 🚀
