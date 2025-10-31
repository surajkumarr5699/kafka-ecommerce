import { Kafka, Producer, ProducerRecord, RecordMetadata } from 'kafkajs';
import { Logger } from '../logger';

export interface KafkaProducerConfig {
  clientId: string;
  brokers: string[];
  logger: Logger;
  retries?: number;
  retryTime?: number;
}

/**
 * Kafka Producer wrapper with retry logic and error handling
 */
export class KafkaProducerWrapper {
  private kafka: Kafka;
  private producer: Producer;
  private logger: Logger;
  private isConnected: boolean = false;

  constructor(config: KafkaProducerConfig) {
    this.logger = config.logger;
    
    this.kafka = new Kafka({
      clientId: config.clientId,
      brokers: config.brokers,
      retry: {
        retries: config.retries || 5,
        initialRetryTime: config.retryTime || 300,
        maxRetryTime: 30000,
      },
    });

    this.producer = this.kafka.producer({
      allowAutoTopicCreation: true,
      transactionalId: undefined,
      maxInFlightRequests: 5,
      idempotent: true,
    });
  }

  /**
   * Connect to Kafka broker
   */
  async connect(): Promise<void> {
    try {
      await this.producer.connect();
      this.isConnected = true;
      this.logger.info('Kafka producer connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect Kafka producer', { error });
      throw error;
    }
  }

  /**
   * Disconnect from Kafka broker
   */
  async disconnect(): Promise<void> {
    try {
      await this.producer.disconnect();
      this.isConnected = false;
      this.logger.info('Kafka producer disconnected');
    } catch (error) {
      this.logger.error('Error disconnecting Kafka producer', { error });
      throw error;
    }
  }

  /**
   * Send a message to Kafka topic with retry logic
   * @param topic - Kafka topic name
   * @param messages - Array of messages to send
   * @returns Record metadata
   */
  async send(topic: string, messages: Array<{ key?: string; value: string; headers?: any }>): Promise<RecordMetadata[]> {
    if (!this.isConnected) {
      throw new Error('Producer is not connected. Call connect() first.');
    }

    try {
      const record: ProducerRecord = {
        topic,
        messages: messages.map(msg => ({
          key: msg.key,
          value: msg.value,
          headers: msg.headers,
        })),
      };

      const metadata = await this.producer.send(record);
      this.logger.debug('Message sent successfully', { topic, metadata });
      return metadata;
    } catch (error) {
      this.logger.error('Failed to send message', { topic, error });
      throw error;
    }
  }

  /**
   * Send a single event to Kafka topic
   * @param topic - Kafka topic name
   * @param event - Event object to send
   * @param key - Optional partition key
   * @returns Record metadata
   */
  async sendEvent<T>(topic: string, event: T, key?: string): Promise<RecordMetadata[]> {
    const message = {
      key: key || undefined,
      value: JSON.stringify(event),
      headers: {
        'content-type': 'application/json',
        timestamp: Date.now().toString(),
      },
    };

    return this.send(topic, [message]);
  }

  /**
   * Check if producer is connected
   */
  isProducerConnected(): boolean {
    return this.isConnected;
  }
}
