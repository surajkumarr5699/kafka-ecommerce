import { Logger } from '@ecommerce/common';
import { HttpClient } from './http-client';

export interface StockInfo {
  productId: string;
  productName: string;
  availableQuantity: number;
  reservedQuantity: number;
  totalQuantity: number;
}

export interface StockReservationInfo {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  status: 'PENDING' | 'RESERVED' | 'RELEASED' | 'COMMITTED' | 'FAILED';
  failureReason?: string;
  expiresAt?: string;
  createdAt: string;
}

export class StockClient {
  private httpClient: HttpClient;
  private logger: Logger;

  constructor(baseURL: string, logger: Logger) {
    this.logger = logger;
    this.httpClient = new HttpClient({ baseURL }, logger);
  }

  async getStockInfo(productId: string): Promise<StockInfo | null> {
    this.logger.debug('Fetching stock info', { productId });
    
    try {
      const stock = await this.httpClient.get<StockInfo>(`/stock/${productId}`);
      
      if (stock) {
        this.logger.debug('Stock info retrieved', { 
          productId, 
          available: stock.availableQuantity 
        });
      }
      
      return stock;
    } catch (error) {
      this.logger.error('Failed to fetch stock info', { productId, error });
      return null;
    }
  }

  async getReservationsByOrderId(orderId: string): Promise<StockReservationInfo[]> {
    this.logger.debug('Fetching stock reservations', { orderId });
    
    try {
      const reservations = await this.httpClient.get<StockReservationInfo[]>(
        `/stock/reservations/order/${orderId}`
      );
      
      return reservations || [];
    } catch (error) {
      this.logger.error('Failed to fetch stock reservations', { orderId, error });
      return [];
    }
  }

  async getMultipleStockInfo(productIds: string[]): Promise<Map<string, StockInfo>> {
    this.logger.debug('Fetching multiple stock info', { count: productIds.length });
    
    const stockMap = new Map<string, StockInfo>();
    
    await Promise.all(
      productIds.map(async (productId) => {
        const stock = await this.getStockInfo(productId);
        if (stock) {
          stockMap.set(productId, stock);
        }
      })
    );
    
    return stockMap;
  }
}
