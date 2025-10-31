import dotenv from 'dotenv';
import { Logger, KafkaProducerWrapper } from '@ecommerce/common';
import { connectMongoDB, disconnectMongoDB } from './config/mongodb';
import { OrderService } from './services/order.service';
import { OrderController } from './controllers/order.controller';
import { createApp } from './app';
import { PaymentClient } from './clients/payment-client';
import { StockClient } from './clients/stock-client';
import { OrderRepository } from './repositories/order.repository';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3001;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');

async function bootstrap() {
  // Initialize logger
  const logger = new Logger({
    serviceName: 'order-service',
    level: 'info',
  });

  try {
    logger.info('Starting Order Service...');

    // Connect to MongoDB
    await connectMongoDB();
    logger.info('MongoDB connected');
    
    // Initialize repository
    const orderRepository = new OrderRepository(logger);

    // Initialize Kafka producer
    const kafkaProducer = new KafkaProducerWrapper({
      clientId: 'order-service',
      brokers: KAFKA_BROKERS,
      logger,
    });
    await kafkaProducer.connect();
    logger.info('Kafka producer connected');

    // Initialize service clients for inter-service communication
    const paymentClient = new PaymentClient(
      process.env.PAYMENT_SERVICE_URL || 'http://localhost:3002',
      logger
    );
    const stockClient = new StockClient(
      process.env.STOCK_SERVICE_URL || 'http://localhost:3003',
      logger
    );
    logger.info('Service clients initialized');

    // Initialize services and controllers
    const orderService = new OrderService(logger, kafkaProducer);
    const orderController = new OrderController(orderService, logger, paymentClient, stockClient);

    // Create Express app
    const app = createApp(orderController, logger);

    // Start server
    const server = app.listen(PORT, () => {
      logger.info(`Order Service running on port ${PORT}`);
      logger.info(`API Documentation available at http://localhost:${PORT}/api-docs`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);

      server.close(async () => {
        logger.info('HTTP server closed');

        try {
          await kafkaProducer.disconnect();
          logger.info('Kafka producer disconnected');

          await disconnectMongoDB();
          logger.info('MongoDB disconnected');

          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown', { error });
          process.exit(1);
        }
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    logger.error('Failed to start Order Service', { error });
    process.exit(1);
  }
}

bootstrap();
