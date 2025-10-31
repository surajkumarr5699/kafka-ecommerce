import { Request, Response, NextFunction } from 'express';
import { OrderService } from '../services/order.service';
import { Logger, ApiResponse, HTTP_STATUS, calculatePagination } from '@ecommerce/common';
import { PaymentClient } from '../clients/payment-client';
import { StockClient } from '../clients/stock-client';

export class OrderController {
  private orderService: OrderService;
  private logger: Logger;
  private paymentClient?: PaymentClient;
  private stockClient?: StockClient;

  constructor(
    orderService: OrderService,
    logger: Logger,
    paymentClient?: PaymentClient,
    stockClient?: StockClient
  ) {
    this.orderService = orderService;
    this.logger = logger;
    this.paymentClient = paymentClient;
    this.stockClient = stockClient;
  }

  createOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const order = await this.orderService.createOrder(req.body);
      
      const response: ApiResponse = {
        success: true,
        data: order,
        timestamp: new Date().toISOString(),
      };

      res.status(HTTP_STATUS.CREATED).json(response);
    } catch (error) {
      next(error);
    }
  };

  getOrderById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const order = await this.orderService.getOrderById(id);

      const response: ApiResponse = {
        success: true,
        data: order,
        timestamp: new Date().toISOString(),
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  getAllOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const { orders, total } = await this.orderService.getAllOrders(page, limit);
      const pagination = calculatePagination(total, page, limit);

      const response: ApiResponse = {
        success: true,
        data: {
          orders,
          pagination,
        },
        timestamp: new Date().toISOString(),
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  getOrdersByCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { customerId } = req.params;
      const orders = await this.orderService.getOrdersByCustomerId(customerId);

      const response: ApiResponse = {
        success: true,
        data: orders,
        timestamp: new Date().toISOString(),
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateOrderStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
      if (!validStatuses.includes(status)) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: 'INVALID_STATUS',
            message: 'Invalid order status',
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const order = await this.orderService.updateOrderStatus(id, status);

      const response: ApiResponse = {
        success: true,
        data: order,
        timestamp: new Date().toISOString(),
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  cancelOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const order = await this.orderService.cancelOrder(id);

      const response: ApiResponse = {
        success: true,
        data: order,
        timestamp: new Date().toISOString(),
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error) {
      next(error);
    }
  };

  getEnrichedOrderDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      
      // Get base order data
      const order = await this.orderService.getOrderById(id);

      // Fetch payment info if client is available
      let paymentInfo = null;
      if (this.paymentClient) {
        paymentInfo = await this.paymentClient.getPaymentByOrderId(id);
      }

      // Fetch stock reservations if client is available
      let stockReservations: any[] = [];
      if (this.stockClient) {
        stockReservations = await this.stockClient.getReservationsByOrderId(id);
      }

      // Fetch current stock levels for each product
      const stockInfo = new Map();
      if (this.stockClient && order.items) {
        const productIds = order.items.map((item: any) => item.productId);
        const stockData = await this.stockClient.getMultipleStockInfo(productIds);
        stockData.forEach((stock, productId) => {
          stockInfo.set(productId, stock);
        });
      }

      // Compose enriched response
      const enrichedOrder = {
        ...order,
        payment: paymentInfo ? {
          id: paymentInfo.id,
          status: paymentInfo.status,
          amount: paymentInfo.amount,
          transactionId: paymentInfo.transactionId,
          paymentMethod: paymentInfo.paymentMethod,
          processedAt: paymentInfo.processedAt,
        } : null,
        stockReservations: stockReservations.map((reservation: any) => ({
          id: reservation.id,
          productId: reservation.productId,
          quantity: reservation.quantity,
          status: reservation.status,
          expiresAt: reservation.expiresAt,
        })),
        items: order.items?.map((item: any) => {
          const stock = stockInfo.get(item.productId);
          return {
            ...item,
            currentStock: stock ? {
              available: stock.availableQuantity,
              reserved: stock.reservedQuantity,
              total: stock.totalQuantity,
            } : null,
          };
        }),
      };

      const response: ApiResponse = {
        success: true,
        data: enrichedOrder,
        timestamp: new Date().toISOString(),
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error) {
      next(error);
    }
  };
}
