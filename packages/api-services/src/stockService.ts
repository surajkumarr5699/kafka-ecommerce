import apiClient, { STOCK_SERVICE_URL } from './config';
import { InventoryItem, UpdateInventoryRequest } from '@kafka-ecommerce/shared-types';

export const stockApi = {
  getAllInventory: async (): Promise<InventoryItem[]> => {
    const response = await apiClient.get(`${STOCK_SERVICE_URL}/api/v1/inventory`);
    return response.data;
  },

  getInventoryByProductId: async (productId: string): Promise<InventoryItem> => {
    const response = await apiClient.get(
      `${STOCK_SERVICE_URL}/api/v1/inventory/${productId}`
    );
    return response.data;
  },

  createInventory: async (data: UpdateInventoryRequest): Promise<InventoryItem> => {
    const response = await apiClient.post(
      `${STOCK_SERVICE_URL}/api/v1/inventory`,
      data
    );
    return response.data;
  },

  updateInventory: async (
    productId: string,
    data: Partial<UpdateInventoryRequest>
  ): Promise<InventoryItem> => {
    const response = await apiClient.put(
      `${STOCK_SERVICE_URL}/api/v1/inventory/${productId}`,
      data
    );
    return response.data;
  },

  deleteInventory: async (productId: string): Promise<void> => {
    await apiClient.delete(`${STOCK_SERVICE_URL}/api/v1/inventory/${productId}`);
  },
} as const;
