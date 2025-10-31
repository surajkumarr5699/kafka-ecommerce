import { Request, Response, NextFunction } from 'express';
import { BaseError, Logger, HTTP_STATUS } from '@ecommerce/common';

export function errorHandler(logger: Logger) {
  return (err: Error, req: Request, res: Response, next: NextFunction): void => {
    logger.error('Error occurred', {
      error: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });

    if (err instanceof BaseError) {
      res.status(err.statusCode).json({
        success: false,
        error: {
          code: err.constructor.name,
          message: err.message,
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Unknown error
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
      timestamp: new Date().toISOString(),
    });
  };
}
