import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { Logger, API_PREFIX, HealthCheckResponse } from '@ecommerce/common';
import { createOrderRoutes } from './routes/order.routes';
import { OrderController } from './controllers/order.controller';
import { errorHandler } from './middleware/error.middleware';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Order Service API',
      version: '1.0.0',
      description: 'Order management microservice API documentation',
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3001}`,
        description: 'Development server',
      },
    ],
  },
  apis: ['./src/routes/*.ts'],
};

export function createApp(orderController: OrderController, logger: Logger): Application {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors());

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
  });
  app.use(limiter);

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Swagger documentation
  const swaggerSpec = swaggerJsdoc(swaggerOptions);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  // Health check endpoint
  app.get('/health', (req, res) => {
    const healthCheck: HealthCheckResponse = {
      status: 'healthy',
      service: 'order-service',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
    res.status(200).json(healthCheck);
  });

  // Metrics endpoint (placeholder)
  app.get('/metrics', (req, res) => {
    res.status(200).json({
      service: 'order-service',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  // API routes
  app.use(`${API_PREFIX}/orders`, createOrderRoutes(orderController));

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
      },
      timestamp: new Date().toISOString(),
    });
  });

  // Error handling middleware (must be last)
  app.use(errorHandler(logger));

  return app;
}
