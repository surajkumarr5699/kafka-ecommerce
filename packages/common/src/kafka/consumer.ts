import { Kafka, Consumer, EachMessagePayload, ConsumerConfig as KafkaJsConsumerConfig } from 'kafkajs';
import { Logger } from '../logger';

export interface ConsumerConfig {
  clientId: string;
  brokers: string[];
  groupId: string;
  logger: Logger;
  fromBeginning?: boolean;
}

export type MessageHandler = (payload: EachMessagePayload) => Promise<void>;

/**
 * Kafka Consumer wrapper with error handling and dead letter queue support
 */
export class KafkaConsumerWrapper {
  private kafka: Kafka;
  private consumer: Consumer;
  private logger: Logger;
  private isConnected: boolean = false;
  private messageHandlers: Map<string, MessageHandler> = new Map();

  constructor(config: ConsumerConfig) {
    this.logger = config.logger;
    
    this.kafka = new Kafka({
      clientId: config.clientId,
      brokers: config.brokers,
      retry: {
        retries: 5,
        initialRetryTime: 300,
        maxRetryTime: 30000,
      },
    });

    const consumerConfig: KafkaJsConsumerConfig = {
      groupId: config.groupId,
      sessionTimeout: 30000,
      heartbeatInterval: 3000,
      maxBytesPerPartition: 1048576,
      retry: {
        retries: 5,
      },
    };

    this.consumer = this.kafka.consumer(consumerConfig);
  }

  /**
   * Connect to Kafka broker
   */
  async connect(): Promise<void> {
    try {
      await this.consumer.connect();
      this.isConnected = true;
      this.logger.info('Kafka consumer connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect Kafka consumer', { error });
      throw error;
    }
  }

  /**
   * Disconnect from Kafka broker
   */
  async disconnect(): Promise<void> {
    try {
      await this.consumer.disconnect();
      this.isConnected = false;
      this.logger.info('Kafka consumer disconnected');
    } catch (error) {
      this.logger.error('Error disconnecting Kafka consumer', { error });
      throw error;
    }
  }

  /**
   * Subscribe to Kafka topics
   * @param topics - Array of topic names or patterns
   * @param fromBeginning - Whether to read from the beginning
   */
  async subscribe(topics: string[], fromBeginning: boolean = false): Promise<void> {
    if (!this.isConnected) {
      throw new Error('Consumer is not connected. Call connect() first.');
    }

    try {
      for (const topic of topics) {
        await this.consumer.subscribe({ topic, fromBeginning });
        this.logger.info(`Subscribed to topic: ${topic}`);
      }
    } catch (error) {
      this.logger.error('Failed to subscribe to topics', { topics, error });
      throw error;
    }
  }

  /**
   * Register a message handler for a specific topic
   * @param topic - Topic name
   * @param handler - Message handler function
   */
  registerHandler(topic: string, handler: MessageHandler): void {
    this.messageHandlers.set(topic, handler);
    this.logger.info(`Registered handler for topic: ${topic}`);
  }

  /**
   * Start consuming messages
   */
  async consume(): Promise<void> {
    if (!this.isConnected) {
      throw new Error('Consumer is not connected. Call connect() first.');
    }

    await this.consumer.run({
      autoCommit: false,
      eachMessage: async (payload: EachMessagePayload) => {
        const { topic, partition, message } = payload;
        const handler = this.messageHandlers.get(topic);

        if (!handler) {
          this.logger.warn(`No handler registered for topic: ${topic}`);
          await this.consumer.commitOffsets([
            { topic, partition, offset: (Number(message.offset) + 1).toString() },
          ]);
          return;
        }

        try {
          this.logger.debug('Processing message', {
            topic,
            partition,
            offset: message.offset,
          });

          await handler(payload);

          // Commit offset after successful processing
          await this.consumer.commitOffsets([
            { topic, partition, offset: (Number(message.offset) + 1).toString() },
          ]);

          this.logger.debug('Message processed successfully', {
            topic,
            partition,
            offset: message.offset,
          });
        } catch (error) {
          this.logger.error('Error processing message', {
            topic,
            partition,
            offset: message.offset,
            error,
          });

          // In production, you would send to dead letter queue here
          // For now, we'll commit the offset to avoid reprocessing
          await this.handleFailedMessage(payload, error);
        }
      },
    });
  }

  /**
   * Handle failed message processing
   * In production, this would send to a dead letter queue
   * @param payload - Message payload
   * @param error - Error that occurred
   */
  private async handleFailedMessage(payload: EachMessagePayload, error: any): Promise<void> {
    const { topic, partition, message } = payload;
    
    this.logger.error('Moving message to dead letter queue (simulated)', {
      topic,
      partition,
      offset: message.offset,
      error: error.message,
    });

    // Commit offset to prevent infinite retry
    await this.consumer.commitOffsets([
      { topic, partition, offset: (Number(message.offset) + 1).toString() },
    ]);
  }

  /**
   * Graceful shutdown
   */
  async shutdown(): Promise<void> {
    this.logger.info('Shutting down consumer gracefully...');
    await this.disconnect();
  }
}
