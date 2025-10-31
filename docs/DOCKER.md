# Docker Deployment Guide

Complete guide for running the E-Commerce Microservices Platform with Docker.

## Overview

The system consists of 7 Docker containers:
- **Infrastructure**: MongoDB, Kafka, Zookeeper
- **Microservices**: Order, Payment, Stock, Notification

## Quick Start

```bash
# Start everything
docker-compose up -d

# View logs
docker-compose logs -f

# Stop everything
docker-compose down
```

## Container Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Docker Network                       │
│                  (ecommerce-network)                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ MongoDB  │  │  Kafka   │  │Zookeeper │               │
│  │  :27017  │  │  :9092   │  │  :2181   │               │
│  └──────────┘  └──────────┘  └──────────┘               │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐   │
│  │  Order   │  │ Payment  │  │  Stock   │  │ Notif  │   │
│  │  :3001   │  │  :3002   │  │  :3003   │  │ :3004  │   │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Services Configuration

### Infrastructure Services

#### MongoDB
- **Image**: mongo:7.0
- **Port**: 27017
- **Credentials**: admin/admin123
- **Databases**: order_db, payment_db, stock_db
- **Volume**: mongodb-data (persistent)

#### Kafka
- **Image**: confluentinc/cp-kafka:7.5.0
- **Ports**: 9092 (external), 29092 (internal)
- **Topics**: Auto-created
- **Depends on**: Zookeeper

#### Zookeeper
- **Image**: confluentinc/cp-zookeeper:7.5.0
- **Port**: 2181

### Microservices

#### Order Service
- **Build**: services/order-service/Dockerfile
- **Port**: 3001
- **Environment**:
  - MONGODB_URI: mongodb://admin:admin123@mongodb:27017/order_db?authSource=admin
  - KAFKA_BROKERS: kafka:29092
- **Health Check**: GET /health every 30s

#### Payment Service
- **Build**: services/payment-service/Dockerfile
- **Port**: 3002
- **Environment**:
  - MONGODB_URI: mongodb://admin:admin123@mongodb:27017/payment_db?authSource=admin
  - KAFKA_BROKERS: kafka:29092
- **Health Check**: GET /health every 30s

#### Stock Service
- **Build**: services/stock-service/Dockerfile
- **Port**: 3003
- **Environment**:
  - MONGODB_URI: mongodb://admin:admin123@mongodb:27017/stock_db?authSource=admin
  - KAFKA_BROKERS: kafka:29092
- **Health Check**: GET /health every 30s

#### Notification Service
- **Build**: services/notification-service/Dockerfile
- **Port**: 3004
- **Environment**:
  - KAFKA_BROKERS: kafka:29092
- **No Health Check**: No HTTP endpoints

## Docker Commands

### Starting Services

```bash
# Start all services
docker-compose up -d

# Start specific services
docker-compose up -d order-service payment-service

# Start infrastructure only
docker-compose up -d mongodb kafka zookeeper

# Start with build (after code changes)
docker-compose up -d --build

# Start and view logs
docker-compose up
```

### Viewing Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f order-service

# Last 100 lines
docker-compose logs --tail=100 order-service

# Since timestamp
docker-compose logs --since 2024-01-01T00:00:00 order-service
```

### Managing Services

```bash
# Stop all services
docker-compose stop

# Stop specific service
docker-compose stop order-service

# Start stopped services
docker-compose start

# Restart services
docker-compose restart

# Restart specific service
docker-compose restart order-service
```

### Cleanup

```bash
# Stop and remove containers
docker-compose down

# Stop, remove containers and volumes (deletes data!)
docker-compose down -v

# Remove unused images
docker image prune -a

# Remove all unused resources
docker system prune -a --volumes
```

### Monitoring

```bash
# View running containers
docker-compose ps

# View resource usage
docker stats

# View specific container stats
docker stats order-service

# Inspect container
docker inspect order-service

# View container processes
docker top order-service
```

### Debugging

```bash
# Execute command in container
docker-compose exec order-service sh

# View environment variables
docker-compose exec order-service env

# Check MongoDB connection
docker-compose exec mongodb mongosh -u admin -p admin123 --authenticationDatabase admin

# Check Kafka topics
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092

# View container logs
docker logs order-service

# Follow logs in real-time
docker logs -f order-service
```

## Health Checks

All microservices have health checks configured:

```bash
# Check health status
docker-compose ps

# Healthy services show: Up (healthy)
# Unhealthy services show: Up (unhealthy)
```

Manual health checks:

```bash
curl http://localhost:3001/health  # Order Service
curl http://localhost:3002/health  # Payment Service
curl http://localhost:3003/health  # Stock Service
```

## Volumes

### MongoDB Data Volume

```bash
# View volumes
docker volume ls

# Inspect volume
docker volume inspect kafka-ecommerce_mongodb-data

# Backup volume
docker run --rm -v kafka-ecommerce_mongodb-data:/data -v $(pwd):/backup alpine tar czf /backup/mongodb-backup.tar.gz /data

# Restore volume
docker run --rm -v kafka-ecommerce_mongodb-data:/data -v $(pwd):/backup alpine tar xzf /backup/mongodb-backup.tar.gz -C /
```

## Networking

### Network Configuration

All services run on the `ecommerce-network` bridge network.

```bash
# View networks
docker network ls

# Inspect network
docker network inspect kafka-ecommerce_ecommerce-network

# View connected containers
docker network inspect kafka-ecommerce_ecommerce-network | grep Name
```

### Service Discovery

Services communicate using container names:
- `mongodb:27017`
- `kafka:29092`
- `zookeeper:2181`

## Building Images

### Build All Services

```bash
docker-compose build
```

### Build Specific Service

```bash
docker-compose build order-service
```

### Build with No Cache

```bash
docker-compose build --no-cache
```

### View Images

```bash
docker images | grep kafka-ecommerce
```

## Troubleshooting

### Services Won't Start

```bash
# Check logs
docker-compose logs

# Check specific service
docker-compose logs order-service

# Restart services
docker-compose restart

# Rebuild and restart
docker-compose up -d --build
```

### Port Already in Use

```bash
# Find process using port
netstat -ano | findstr :3001  # Windows
lsof -i :3001                 # Linux/Mac

# Change port in docker-compose.yml
ports:
  - "3005:3001"  # Map to different host port
```

### MongoDB Connection Issues

```bash
# Check MongoDB is running
docker-compose ps mongodb

# View MongoDB logs
docker-compose logs mongodb

# Connect to MongoDB
docker-compose exec mongodb mongosh -u admin -p admin123 --authenticationDatabase admin

# Restart MongoDB
docker-compose restart mongodb
```

### Kafka Issues

```bash
# Check Kafka is running
docker-compose ps kafka

# View Kafka logs
docker-compose logs kafka

# List topics
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092

# Restart Kafka
docker-compose restart zookeeper kafka
```

### Out of Memory

```bash
# Increase Docker memory limit in Docker Desktop settings
# Recommended: 4GB minimum, 8GB for production

# View resource usage
docker stats

# Clean up unused resources
docker system prune -a
```

### Disk Space Issues

```bash
# Check disk usage
docker system df

# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune

# Remove everything unused
docker system prune -a --volumes
```

## Production Considerations

### Security

```bash
# Use secrets for credentials
# Don't expose unnecessary ports
# Use non-root users in containers
# Scan images for vulnerabilities
docker scan order-service
```

### Performance

```bash
# Limit resources per container
services:
  order-service:
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
```

### Monitoring

```bash
# Use Docker health checks
# Implement logging aggregation
# Monitor resource usage
# Set up alerts
```

## Docker Compose Commands Reference

| Command | Description |
|---------|-------------|
| `docker-compose up -d` | Start all services in background |
| `docker-compose down` | Stop and remove containers |
| `docker-compose ps` | List containers |
| `docker-compose logs -f` | Follow logs |
| `docker-compose restart` | Restart services |
| `docker-compose build` | Build images |
| `docker-compose pull` | Pull latest images |
| `docker-compose exec <service> sh` | Execute shell in container |
| `docker-compose stop` | Stop services |
| `docker-compose start` | Start stopped services |

## Next Steps

- Read [Setup Guide](SETUP.md) for detailed installation
- Review [Architecture](ARCHITECTURE.md) for system design
- Check [API Reference](API.md) for endpoints
- See [Development Guide](DEVELOPMENT.md) for contributing
