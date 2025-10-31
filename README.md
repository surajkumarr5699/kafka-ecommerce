# 🛒 E-Commerce Microservices Platform

> Event-driven e-commerce system built with Node.js, TypeScript, MongoDB, and Apache Kafka

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green.svg)](https://www.mongodb.com/)
[![Kafka](https://img.shields.io/badge/Kafka-7.5.0-black.svg)](https://kafka.apache.org/)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [Documentation](#documentation)
- [Tech Stack](#tech-stack)

## 🎯 Overview

A production-ready microservices platform demonstrating event-driven architecture with automatic inventory management, payment processing, and real-time notifications.

### Key Highlights

- **Event-Driven**: Services communicate via Apache Kafka
- **Automatic Updates**: Inventory automatically updates when orders are placed
- **Scalable**: Each service has its own MongoDB database
- **Real-time**: Instant notifications via Kafka events
- **Production-Ready**: Complete error handling, logging, and monitoring

## ✨ Features

### 🛍️ Order Management
- Create orders with multiple items
- View order history and details
- Update order status
- Cancel orders
- Customer order tracking

### 💳 Payment Processing
- Automatic payment processing on order creation
- Payment gateway simulation
- Transaction tracking
- Payment status updates

### 📦 Inventory Management
- **Automatic stock updates** when orders are placed
- Real-time inventory tracking
- Stock reservation system
- Low stock alerts

### 📧 Notifications
- Real-time email notifications
- Payment confirmations
- Stock reservation alerts
- Order status updates

## 🏗️ Architecture

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│                    Order Service (3001)                 │
│                    MongoDB: order_db                    │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │ Kafka Events │
                    └──────┬───────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
          ▼                ▼                ▼
┌─────────────────┐ ┌──────────────┐ ┌─────────────────┐
│ Payment Service │ │Stock Service │ │Notification Svc │
│   Port: 3002    │ │  Port: 3003  │ │   Port: 3004    │
│ DB: payment_db  │ │ DB: stock_db │ │   (No DB)       │
└─────────────────┘ └──────────────┘ └─────────────────┘
```

### Data Flow Example

```
1. Customer creates order
   ↓
2. Order saved to MongoDB (order_db)
   ↓
3. Kafka event: "OrderCreated"
   ↓
4. Payment Service → Processes payment
   ↓
5. Stock Service → Updates inventory
   - availableQuantity: 100 → 98
   - reservedQuantity: 0 → 2
   ↓
6. Notification Service → Sends emails
```

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- (Optional) Node.js 18+ and npm 9+ for local development

### Option 1: Run Everything in Docker (Recommended)

```bash
# 1. Clone repository
git clone <repository-url>
cd kafka-ecommerce

# 2. Start all services (infrastructure + microservices)
docker-compose up -d

# 3. View logs
docker-compose logs -f

# 4. Check service health
curl http://localhost:3001/health  # Order Service
curl http://localhost:3002/health  # Payment Service
curl http://localhost:3003/health  # Stock Service
```

### Option 2: Run Locally (Development)

```bash
# 1. Clone repository
git clone <repository-url>
cd kafka-ecommerce

# 2. Install dependencies
npm install

# 3. Build all services
npm run build

# 4. Start infrastructure only (MongoDB, Kafka, Zookeeper)
docker-compose up -d mongodb kafka zookeeper

# 5. Start all microservices locally
npm run dev
```

### Verify Installation

```bash
# Check all services are healthy
curl http://localhost:3001/health  # Order Service
curl http://localhost:3002/health  # Payment Service
curl http://localhost:3003/health  # Stock Service
```

### Create Your First Order

```bash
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
```

### Check Inventory Was Updated

```bash
curl http://localhost:3003/api/v1/inventory/prod-001
```

You'll see `availableQuantity` decreased and `reservedQuantity` increased!

## 📚 API Documentation

### Swagger UI
```
http://localhost:3001/api-docs
```

### Order Service Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/orders` | Create new order |
| GET | `/api/v1/orders` | List all orders |
| GET | `/api/v1/orders/:id` | Get order by ID |
| GET | `/api/v1/orders/customer/:customerId` | Get customer orders |
| PATCH | `/api/v1/orders/:id/status` | Update order status |
| POST | `/api/v1/orders/:id/cancel` | Cancel order |

### Stock Service Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/inventory` | List all inventory |
| GET | `/api/v1/inventory/:productId` | Get product inventory |

## 📖 Documentation

Detailed documentation is available in the `docs/` folder:

- **[Setup Guide](docs/SETUP.md)** - Detailed installation and configuration
- **[API Reference](docs/API.md)** - Complete API documentation
- **[Architecture](docs/ARCHITECTURE.md)** - System design and patterns
- **[Database Schema](docs/DATABASE.md)** - MongoDB collections and relationships
- **[Kafka Events](docs/EVENTS.md)** - Event specifications and flow
- **[Development Guide](docs/DEVELOPMENT.md)** - Contributing and development workflow

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.0+
- **Framework**: Express.js
- **Database**: MongoDB 7.0 with Mongoose
- **Message Broker**: Apache Kafka 7.5.0
- **Validation**: Joi
- **Logging**: Pino

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Orchestration**: Zookeeper
- **API Documentation**: Swagger/OpenAPI

### Architecture Patterns
- Microservices Architecture
- Event-Driven Architecture
- CQRS (Command Query Responsibility Segregation)
- Saga Pattern
- Repository Pattern

## 📊 Project Structure

```
kafka-ecommerce/
├── packages/
│   └── common/              # Shared utilities and types
├── services/
│   ├── order-service/       # Order management
│   ├── payment-service/     # Payment processing
│   ├── stock-service/       # Inventory management
│   └── notification-service/# Notifications
├── docs/                    # Documentation
├── docker-compose.yml       # Infrastructure setup
├── package.json            # Workspace configuration
└── README.md               # This file
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests for specific service
npm test --workspace=@ecommerce/order-service

# Run with coverage
npm test -- --coverage
```

## 🔧 Configuration

Each service uses environment variables. Create `.env` files:

```env
# MongoDB
MONGODB_URI=mongodb://admin:admin123@localhost:27017/[dbname]?authSource=admin

# Kafka
KAFKA_BROKERS=localhost:9092

# Service Port
PORT=3001
```

## 📈 Monitoring

### Health Checks
All services expose `/health` endpoints for monitoring.

### Logs
Services use structured logging with Pino. View logs in the terminal or configure log aggregation.

## 🙏 Acknowledgments

- Built with modern microservices best practices
- Inspired by real-world e-commerce systems
- Uses industry-standard tools and patterns

---

**Built with ❤️ using Node.js, TypeScript, MongoDB, and Apache Kafka**
