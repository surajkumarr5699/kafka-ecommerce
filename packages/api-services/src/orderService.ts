import apiClient, { ORDER_SERVICE_URL } from './config';
import { Order, CreateOrderRequest } from '@kafka-ecommerce/shared-types';

export const orderApi = {
  createOrder: async (data: CreateOrderRequest): Promise<Order> => {
    const response = await apiClient.post(`${ORDER_SERVICE_URL}/api/v1/orders`, data);
    return response.data;
  },

  getAllOrders: async (page = 1, limit = 50): Promise<Order[]> => {
    const response = await apiClient.get(`${ORDER_SERVICE_URL}/api/v1/orders`, {
      params: { page, limit },
    });
    return response?.data?.data?.orders;
  },

  getOrderById: async (id: string): Promise<Order> => {
    const response = await apiClient.get(`${ORDER_SERVICE_URL}/api/v1/orders/${id}`);
    return response.data;
  },

  getOrdersByCustomer: async (customerId: string): Promise<Order[]> => {
    const response = await apiClient.get(
      `${ORDER_SERVICE_URL}/api/v1/orders/customer/${customerId}`
    );
    return response?.data?.data || [];
  },

  updateOrderStatus: async (id: string, status: string): Promise<Order> => {
    const response = await apiClient.patch(
      `${ORDER_SERVICE_URL}/api/v1/orders/${id}/status`,
      { status }
    );
    return response.data;
  },

  cancelOrder: async (id: string): Promise<Order> => {
    const response = await apiClient.post(
      `${ORDER_SERVICE_URL}/api/v1/orders/${id}/cancel`
    );
    return response.data;
  },

  getEnrichedOrderDetails: async (id: string): Promise<any> => {
    const response = await apiClient.get(
      `${ORDER_SERVICE_URL}/api/v1/orders/${id}/details`
    );
    return response.data;
  },
} as const;
