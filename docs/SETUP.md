# Setup Guide

Complete installation and configuration guide for the E-Commerce Microservices Platform.

## Prerequisites

### Required Software

- **Docker**: Latest version
- **Docker Compose**: Latest version  
- **Git**: For cloning the repository
- **(Optional) Node.js 18+** and **npm 9+**: Only for local development

### System Requirements

- **RAM**: Minimum 4GB (8GB recommended)
- **Disk Space**: 5GB free space
- **OS**: Linux, macOS, or Windows with WSL2

## Installation Options

You can run the system in two ways:
1. **Docker (Recommended)**: All services run in containers
2. **Local Development**: Services run on your machine

---

## Option 1: Docker Deployment (Recommended)

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd kafka-ecommerce
```

### Step 2: Start All Services

```bash
# Start everything (infrastructure + microservices)
docker-compose up -d
```

This will:
- Build Docker images for all services
- Start MongoDB, Kafka, Zookeeper
- Start all 4 microservices
- Set up networking and health checks

### Step 3: View Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f order-service
docker-compose logs -f payment-service
docker-compose logs -f stock-service
docker-compose logs -f notification-service
```

### Step 4: Verify Installation

```bash
# Check all containers are running
docker-compose ps

# Check service health
curl http://localhost:3001/health  # Order Service
curl http://localhost:3002/health  # Payment Service
curl http://localhost:3003/health  # Stock Service

# Expected response: {"status":"healthy","service":"..."}
```

### Docker Management Commands

```bash
# Stop all services
docker-compose stop

# Start all services
docker-compose start

# Restart all services
docker-compose restart

# Stop and remove all containers
docker-compose down

# Stop and remove all containers + volumes (deletes data)
docker-compose down -v

# Rebuild services after code changes
docker-compose up -d --build

# View resource usage
docker stats
```

---

## Option 2: Local Development

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd kafka-ecommerce
```

### Step 2: Install Dependencies

```bash
# Install all workspace dependencies
npm install

# This will install dependencies for:
# - Root workspace
# - Common package
# - All 4 microservices
```

### Step 3: Build All Services

```bash
npm run build
```

This compiles TypeScript to JavaScript for all services.

### Step 4: Start Infrastructure Only

```bash
# Start MongoDB, Kafka, and Zookeeper (no microservices)
docker-compose up -d mongodb kafka zookeeper

# Verify containers are running
docker ps
```

You should see:
- `mongodb` - Port 27017
- `kafka` - Port 9092
- `zookeeper` - Port 2181

### Step 5: Start Microservices Locally

```bash
npm run dev
```

This starts all 4 services concurrently on your machine:
- Order Service (Port 3001)
- Payment Service (Port 3002)
- Stock Service (Port 3003)
- Notification Service (Port 3004)

### Step 6: Verify Installation

```bash
# Check service health
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:3003/health

# Expected response: {"status":"healthy","service":"..."}
```

---

## Configuration

### Environment Variables

Each service uses `.env` files for configuration.

#### Order Service (.env)
```env
PORT=3001
MONGODB_URI=mongodb://admin:admin123@localhost:27017/order_db?authSource=admin
KAFKA_BROKERS=localhost:9092
NODE_ENV=development
```

#### Payment Service (.env)
```env
PORT=3002
MONGODB_URI=mongodb://admin:admin123@localhost:27017/payment_db?authSource=admin
KAFKA_BROKERS=localhost:9092
NODE_ENV=development
```

#### Stock Service (.env)
```env
PORT=3003
MONGODB_URI=mongodb://admin:admin123@localhost:27017/stock_db?authSource=admin
KAFKA_BROKERS=localhost:9092
NODE_ENV=development
```

#### Notification Service (.env)
```env
PORT=3004
KAFKA_BROKERS=localhost:9092
NODE_ENV=development
```

### MongoDB Configuration

Default credentials (configured in docker-compose.yml):
```
Username: admin
Password: admin123
Auth Database: admin
```

Databases:
- `order_db` - Order Service
- `payment_db` - Payment Service
- `stock_db` - Stock Service

### Kafka Configuration

Default settings:
```
Broker: localhost:9092
Zookeeper: localhost:2181
```

Topics (auto-created):
- `order-events`
- `payment-events`
- `stock-events`

## Docker Compose Services

### MongoDB
```yaml
Port: 27017
Image: mongo:7.0
Health Check: Enabled
Volumes: ./data/mongodb
```

### Kafka
```yaml
Port: 9092, 9093
Image: confluentinc/cp-kafka:7.5.0
Depends on: Zookeeper
Health Check: Enabled
```

### Zookeeper
```yaml
Port: 2181
Image: confluentinc/cp-zookeeper:7.5.0
Health Check: Enabled
```

## Troubleshooting

### Services Won't Start

```bash
# Kill existing node processes
taskkill //F //IM node.exe  # Windows
pkill node                   # Linux/Mac

# Restart services
npm run dev
```

### MongoDB Connection Issues

```bash
# Check MongoDB is running
docker ps | grep mongodb

# View MongoDB logs
docker logs mongodb

# Restart MongoDB
docker-compose restart mongodb

# Connect to MongoDB shell
docker exec -it mongodb mongosh -u admin -p admin123 --authenticationDatabase admin
```

### Kafka Issues

```bash
# Check Kafka is running
docker ps | grep kafka

# View Kafka logs
docker logs kafka

# Restart Kafka and Zookeeper
docker-compose restart zookeeper kafka

# Wait 30 seconds for Kafka to fully start
```

### Port Already in Use

```bash
# Find process using port
netstat -ano | findstr :3001  # Windows
lsof -i :3001                 # Linux/Mac

# Kill the process
taskkill //PID <PID> //F      # Windows
kill -9 <PID>                 # Linux/Mac
```

### Build Errors

```bash
# Clean build artifacts
npm run clean

# Reinstall dependencies
rm -rf node_modules
rm -rf services/*/node_modules
npm install

# Rebuild
npm run build
```

## Development Mode

### Running Individual Services

```bash
# Order Service only
npm run dev --workspace=@ecommerce/order-service

# Payment Service only
npm run dev --workspace=@ecommerce/payment-service

# Stock Service only
npm run dev --workspace=@ecommerce/stock-service

# Notification Service only
npm run dev --workspace=@ecommerce/notification-service
```

### Watching for Changes

Services automatically reload when you make changes (using nodemon).

### Debugging

Add breakpoints in your IDE and attach to the Node.js process:

```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "attach",
      "name": "Attach to Order Service",
      "port": 9229,
      "restart": true
    }
  ]
}
```

## Production Deployment

### Build for Production

```bash
npm run build

# Set NODE_ENV
export NODE_ENV=production
```

### Environment Variables

Update `.env` files with production values:
- Use secure MongoDB credentials
- Use production Kafka brokers
- Enable authentication
- Configure SSL/TLS

### Docker Deployment

```bash
# Build Docker images
docker build -t order-service ./services/order-service
docker build -t payment-service ./services/payment-service
docker build -t stock-service ./services/stock-service
docker build -t notification-service ./services/notification-service

# Run with docker-compose
docker-compose -f docker-compose.prod.yml up -d
```

### Kubernetes Deployment

See `k8s/` directory for Kubernetes manifests.

## Next Steps

- Read [API Documentation](API.md)
- Understand [Architecture](ARCHITECTURE.md)
- Review [Database Schema](DATABASE.md)
- Learn about [Kafka Events](EVENTS.md)
- Start [Development](DEVELOPMENT.md)

## Support

If you encounter issues:
1. Check this troubleshooting guide
2. Review service logs
3. Check Docker container status
4. Open an issue on GitHub
