import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { Logger } from '@ecommerce/common';

export interface HttpClientConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
}

export class HttpClient {
  private client: AxiosInstance;
  private logger: Logger;

  constructor(config: HttpClientConfig, logger: Logger) {
    this.logger = logger;
    this.client = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 5000,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    });

    // Request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        this.logger.debug('HTTP Request', {
          method: config.method,
          url: config.url,
          baseURL: config.baseURL,
        });
        return config;
      },
      (error) => {
        this.logger.error('HTTP Request Error', { error });
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging
    this.client.interceptors.response.use(
      (response) => {
        this.logger.debug('HTTP Response', {
          status: response.status,
          url: response.config.url,
        });
        return response;
      },
      (error) => {
        this.logger.error('HTTP Response Error', {
          status: error.response?.status,
          url: error.config?.url,
          message: error.message,
        });
        return Promise.reject(error);
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T | null> {
    try {
      const response = await this.client.get<T>(url, config);
      return response.data;
    } catch (error) {
      this.logger.warn('GET request failed', { url, error });
      return null;
    }
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T | null> {
    try {
      const response = await this.client.post<T>(url, data, config);
      return response.data;
    } catch (error) {
      this.logger.warn('POST request failed', { url, error });
      return null;
    }
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T | null> {
    try {
      const response = await this.client.put<T>(url, data, config);
      return response.data;
    } catch (error) {
      this.logger.warn('PUT request failed', { url, error });
      return null;
    }
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T | null> {
    try {
      const response = await this.client.delete<T>(url, config);
      return response.data;
    } catch (error) {
      this.logger.warn('DELETE request failed', { url, error });
      return null;
    }
  }
}
