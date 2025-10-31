import pino from 'pino';

export interface LoggerConfig {
  serviceName: string;
  level?: string;
  prettyPrint?: boolean;
}

/**
 * Creates a configured Pino logger instance with correlation ID support
 * @param config - Logger configuration
 * @returns Configured logger instance
 */
export function createLogger(config: LoggerConfig) {
  const { serviceName, level = 'info', prettyPrint = process.env.NODE_ENV !== 'production' } = config;

  return pino({
    name: serviceName,
    level: process.env.LOG_LEVEL || level,
    ...(prettyPrint && {
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      },
    }),
    formatters: {
      level: (label) => {
        return { level: label };
      },
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    base: {
      service: serviceName,
    },
  });
}

/**
 * Logger class with correlation ID support for request tracing
 */
export class Logger {
  private logger: pino.Logger;

  constructor(config: LoggerConfig) {
    this.logger = createLogger(config);
  }

  /**
   * Creates a child logger with correlation ID
   * @param correlationId - Unique identifier for request tracing
   * @returns Child logger instance
   */
  withCorrelationId(correlationId: string): pino.Logger {
    return this.logger.child({ correlationId });
  }

  info(message: string, ...args: any[]): void {
    this.logger.info(message, ...args);
  }

  error(message: string, ...args: any[]): void {
    this.logger.error(message, ...args);
  }

  warn(message: string, ...args: any[]): void {
    this.logger.warn(message, ...args);
  }

  debug(message: string, ...args: any[]): void {
    this.logger.debug(message, ...args);
  }

  fatal(message: string, ...args: any[]): void {
    this.logger.fatal(message, ...args);
  }

  getLogger(): pino.Logger {
    return this.logger;
  }
}
