import axios from 'axios';

// Base configuration for all API services
export const ORDER_SERVICE_URL = process.env.NEXT_PUBLIC_ORDER_SERVICE_URL || 'http://localhost:3001';
export const STOCK_SERVICE_URL = process.env.NEXT_PUBLIC_STOCK_SERVICE_URL || 'http://localhost:3003';

// Create a base axios instance with common config
const apiClient = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
  // Add any other common config here
});

export default apiClient;
