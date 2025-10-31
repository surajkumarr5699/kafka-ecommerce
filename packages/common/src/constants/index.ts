/**
 * Kafka Topics
 */
export const KAFKA_TOPICS = {
  ORDER_EVENTS: 'order-events',
  PAYMENT_EVENTS: 'payment-events',
  STOCK_EVENTS: 'stock-events',
  NOTIFICATION_EVENTS: 'notification-events',
  DEAD_LETTER_QUEUE: 'dlq-events',
} as const;

/**
 * Kafka Consumer Groups
 */
export const KAFKA_CONSUMER_GROUPS = {
  PAYMENT_SERVICE: 'payment-service-group',
  STOCK_SERVICE: 'stock-service-group',
  NOTIFICATION_SERVICE: 'notification-service-group',
  ORDER_SERVICE: 'order-service-group',
} as const;

/**
 * API Versions
 */
export const API_VERSION = 'v1';
export const API_PREFIX = `/api/${API_VERSION}`;

/**
 * HTTP Status Codes
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * Environment Variables
 */
export const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
  IS_TEST: process.env.NODE_ENV === 'test',
} as const;

/**
 * Default Pagination
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
} as const;

/**
 * Timeouts (in milliseconds)
 */
export const TIMEOUTS = {
  DATABASE_QUERY: 30000,
  KAFKA_PRODUCER: 30000,
  HTTP_REQUEST: 30000,
  GRACEFUL_SHUTDOWN: 10000,
} as const;

/**
 * Retry Configuration
 */
export const RETRY_CONFIG = {
  MAX_RETRIES: 3,
  BASE_DELAY: 1000,
  MAX_DELAY: 30000,
} as const;
