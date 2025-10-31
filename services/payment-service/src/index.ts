import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { Logger, KafkaConsumerWrapper, KafkaProducerWrapper, KAFKA_TOPICS, KAFKA_CONSUMER_GROUPS } from '@ecommerce/common';
import { PaymentService } from './services/payment.service';
import { PaymentRepository } from './repositories/payment.repository';
import { connectMongoDB, disconnectMongoDB } from './config/mongodb';
import { createPaymentRoutes } from './routes/payment.routes';

dotenv.config();

const PORT = process.env.PORT || 3002;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');

async function bootstrap() {
  const logger = new Logger({
    serviceName: 'payment-service',
    level: 'info',
  });

  try {
    logger.info('Starting Payment Service...');

    // Connect to MongoDB
    await connectMongoDB();
    logger.info('MongoDB connected');

    // Initialize repository
    const paymentRepository = new PaymentRepository(logger);

    // Initialize Kafka producer
    const kafkaProducer = new KafkaProducerWrapper({
      clientId: 'payment-service',
      brokers: KAFKA_BROKERS,
      logger,
    });
    await kafkaProducer.connect();
    logger.info('Kafka producer connected');

    // Initialize Kafka consumer
    const kafkaConsumer = new KafkaConsumerWrapper({
      clientId: 'payment-service',
      brokers: KAFKA_BROKERS,
      groupId: KAFKA_CONSUMER_GROUPS.PAYMENT_SERVICE,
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
      res.json({ status: 'healthy', service: 'payment-service' });
    });

    // Payment routes
    app.use('/payments', createPaymentRoutes(paymentRepository, logger));

    // Start HTTP server
    const server = app.listen(PORT, () => {
      logger.info(`Payment Service HTTP server listening on port ${PORT}`);
    });

    // Initialize payment service
    const paymentService = new PaymentService(logger, kafkaProducer, paymentRepository);

    // Subscribe to order events
    await kafkaConsumer.subscribe([KAFKA_TOPICS.ORDER_EVENTS]);

    // Register event handler
    kafkaConsumer.registerHandler(KAFKA_TOPICS.ORDER_EVENTS, async (payload) => {
      const { message } = payload;
      const event = JSON.parse(message.value?.toString() || '{}');

      if (event.eventType === 'OrderCreated') {
        await paymentService.processOrderPayment(event);
      }
    });

    // Start consuming
    await kafkaConsumer.consume();
    logger.info('Payment Service is consuming events');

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
        logger.info('MongoDB disconnected');
        
        process.exit(0);
      } catch (error) {
        logger.error('Error during shutdown', { error });
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    logger.error('Failed to start Payment Service', { error });
    process.exit(1);
  }
}

bootstrap();
