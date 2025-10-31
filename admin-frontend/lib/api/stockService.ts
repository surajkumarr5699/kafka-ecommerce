import apiClient, { STOCK_SERVICE_URL } from './base';
import { InventoryItem, UpdateInventoryRequest } from '@/types';

export const stockApi = {
  /**
   * Get all inventory items
   */
  getAllInventory: async (): Promise<InventoryItem[]> => {
    const response = await apiClient.get(`${STOCK_SERVICE_URL}/api/v1/inventory`);
    return response.data;
  },

  /**
   * Get inventory details for a specific product
   */
  getInventoryByProductId: async (productId: string): Promise<InventoryItem> => {
    const response = await apiClient.get(
      `${STOCK_SERVICE_URL}/api/v1/inventory/${productId}`
    );
    return response.data;
  },

  /**
   * Create a new inventory item
   */
  createInventory: async (data: UpdateInventoryRequest): Promise<InventoryItem> => {
    const response = await apiClient.post(
      `${STOCK_SERVICE_URL}/api/v1/inventory`,
      data
    );
    return response.data;
  },

  /**
   * Update an existing inventory item
   */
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

  /**
   * Delete an inventory item
   */
  deleteInventory: async (productId: string): Promise<void> => {
    await apiClient.delete(`${STOCK_SERVICE_URL}/api/v1/inventory/${productId}`);
  },
} as const;
