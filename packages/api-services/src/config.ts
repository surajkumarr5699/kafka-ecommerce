import axios from 'axios';

export const ORDER_SERVICE_URL = process.env.NEXT_PUBLIC_ORDER_SERVICE_URL || 'http://localhost:3001';
export const STOCK_SERVICE_URL = process.env.NEXT_PUBLIC_STOCK_SERVICE_URL || 'http://localhost:3003';

const apiClient = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiClient;
