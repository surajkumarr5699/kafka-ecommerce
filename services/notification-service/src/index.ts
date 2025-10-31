import 'reflect-metadata';
import dotenv from 'dotenv';
import { Logger, KafkaConsumerWrapper, KAFKA_TOPICS, KAFKA_CONSUMER_GROUPS } from '@ecommerce/common';
import { NotificationService } from './services/notification.service';

dotenv.config();

const PORT = process.env.PORT || 3004;
const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');

async function bootstrap() {
  const logger = new Logger({
    serviceName: 'notification-service',
    level: 'info',
  });

  try {
    logger.info('Starting Notification Service...');

    // Initialize Kafka consumer
    const kafkaConsumer = new KafkaConsumerWrapper({
      clientId: 'notification-service',
      brokers: KAFKA_BROKERS,
      groupId: KAFKA_CONSUMER_GROUPS.NOTIFICATION_SERVICE,
      logger,
    });
    await kafkaConsumer.connect();
    logger.info('Kafka consumer connected');

    // Initialize notification service
    const notificationService = new NotificationService(logger);

    // Subscribe to payment and stock events
    await kafkaConsumer.subscribe([KAFKA_TOPICS.PAYMENT_EVENTS, KAFKA_TOPICS.STOCK_EVENTS]);

    // Register handlers for payment events
    kafkaConsumer.registerHandler(KAFKA_TOPICS.PAYMENT_EVENTS, async (payload) => {
      const { message } = payload;
      const event = JSON.parse(message.value?.toString() || '{}');
      await notificationService.handlePaymentEvent(event);
    });

    // Register handlers for stock events
    kafkaConsumer.registerHandler(KAFKA_TOPICS.STOCK_EVENTS, async (payload) => {
      const { message } = payload;
      const event = JSON.parse(message.value?.toString() || '{}');
      await notificationService.handleStockEvent(event);
    });

    // Start consuming
    await kafkaConsumer.consume();
    logger.info('Notification Service is consuming events');

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);

      try {
        await kafkaConsumer.disconnect();
        logger.info('Kafka consumer closed');
        process.exit(0);
      } catch (error) {
        logger.error('Error during shutdown', { error });
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    logger.error('Failed to start Notification Service', { error });
    process.exit(1);
  }
}

bootstrap();
