import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { Logger, KafkaConsumerWrapper, KafkaProducerWrapper, KAFKA_TOPICS, KAFKA_CONSUMER_GROUPS } from '@ecommerce/common';
import { StockService } from './services/stock.service';
import { InventoryRepository } from './repositories/inventory.repository';
import { StockReservationRepository } from './repositories/stock-reservation.repository';
import { connectMongoDB, disconnectMongoDB } from './config/mongodb';
import { createStockRoutes } from './routes/stock.routes';

dotenv.config();

const PORT = process.env.PORT || 3003;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');

async function bootstrap() {
  const logger = new Logger({
    serviceName: 'stock-service',
    level: 'info',
  });

  try {
    logger.info('Starting Stock Service...');

    // Connect to MongoDB
    await connectMongoDB();
    logger.info('MongoDB connected');

    // Initialize repositories
    const inventoryRepository = new InventoryRepository(logger);
    const reservationRepository = new StockReservationRepository(logger);

    // Seed initial inventory if empty
    try {
      await seedInventory(inventoryRepository, logger);
    } catch (error) {
      logger.warn('Failed to seed inventory (may already exist)', { error });
    }

    // Initialize Kafka producer
    const kafkaProducer = new KafkaProducerWrapper({
      clientId: 'stock-service',
      brokers: KAFKA_BROKERS,
      logger,
    });
    await kafkaProducer.connect();
    logger.info('Kafka producer connected');

    // Initialize Kafka consumer
    const kafkaConsumer = new KafkaConsumerWrapper({
      clientId: 'stock-service',
      brokers: KAFKA_BROKERS,
      groupId: KAFKA_CONSUMER_GROUPS.STOCK_SERVICE,
      logger,
    });
    await kafkaConsumer.connect();
    logger.info('Kafka consumer connected');

    // Initialize Express app
    const app = express();
    
    // Enable CORS for all origins
    app.use(cors({
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true
    }));
    
    app.use(express.json());

    // Health check endpoint
    app.get('/health', (req, res) => {
      res.json({ status: 'healthy', service: 'stock-service' });
    });

    // Stock routes
    app.use('/api/v1/inventory', createStockRoutes(inventoryRepository, reservationRepository, logger));

    // Start HTTP server
    const server = app.listen(PORT, () => {
      logger.info(`Stock Service running on port ${PORT}`);
    });

    // Initialize stock service
    const stockService = new StockService(logger, kafkaProducer, inventoryRepository, reservationRepository);

    // Subscribe to order events
    await kafkaConsumer.subscribe([KAFKA_TOPICS.ORDER_EVENTS]);

    // Register event handler
    kafkaConsumer.registerHandler(KAFKA_TOPICS.ORDER_EVENTS, async (payload) => {
      const { message } = payload;
      const event = JSON.parse(message.value?.toString() || '{}');

      if (event.eventType === 'OrderCreated') {
        await stockService.processStockReservation(event);
      }
    });

    // Start consuming
    await kafkaConsumer.consume();
    logger.info('Stock Service is consuming events');

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);

      try {
        server.close(() => {
          logger.info('HTTP server closed');
        });
        
        await kafkaConsumer.disconnect();
        await kafkaProducer.disconnect();
        logger.info('Kafka connections closed');
        
        await disconnectMongoDB();
        logger.info('MongoDB connection closed');
        
        process.exit(0);
      } catch (error) {
        logger.error('Error during shutdown', { error });
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    logger.error('Failed to start Stock Service', { error });
    process.exit(1);
  }
}

// Seed initial inventory data
async function seedInventory(repository: InventoryRepository, logger: Logger): Promise<void> {
  const products = [
    { 
      productId: 'prod-001', 
      productName: 'Laptop', 
      availableQuantity: 100,
      price: 999.99,
      description: 'High-performance laptop for professionals',
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400'
    },
    { 
      productId: 'prod-100', 
      productName: 'Wireless Mouse', 
      availableQuantity: 50,
      price: 29.99,
      description: 'Ergonomic wireless mouse',
      category: 'Accessories',
      image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400'
    },
    { 
      productId: 'prod-200', 
      productName: 'Test Cancel Product', 
      availableQuantity: 200,
      price: 49.99,
      description: 'Product for testing order cancellation',
      category: 'Test',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'
    },
    { 
      productId: 'prod-003', 
      productName: 'Monitor', 
      availableQuantity: 75,
      price: 299.99,
      description: '27-inch 4K monitor',
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400'
    },
    { 
      productId: 'prod-004', 
      productName: 'Headphones', 
      availableQuantity: 150,
      price: 149.99,
      description: 'Noise-cancelling wireless headphones',
      category: 'Audio',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'
    },
  ];

  for (const product of products) {
    const existing = await repository.findByProductId(product.productId);
    if (!existing) {
      await repository.create({
        productId: product.productId,
        productName: product.productName,
        availableQuantity: product.availableQuantity,
        reservedQuantity: 0,
        totalQuantity: product.availableQuantity,
        price: product.price,
        description: product.description,
        category: product.category,
        image: product.image
      });
      logger.info('Seeded product', { productId: product.productId, quantity: product.availableQuantity });
    }
  }
}

bootstrap();
