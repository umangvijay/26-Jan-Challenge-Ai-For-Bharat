/**
 * API Client Service for Samanvay - Multilingual Mandi Platform
 * 
 * This service provides HTTP client functionality using Axios with:
 * - Configured base URL (localhost:8000)
 * - Request/response interceptors for logging and error handling
 * - Retry logic with exponential backoff (max 3 retries)
 * - Timeout configuration (5s for negotiate, 3s for market-rates)
 * - Error handling and transformation
 * 
 * Requirements: 9.1, 10.1, 13.2
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import type { NegotiateRequest, NegotiateResponse, MarketRatesResponse } from '../types';

// Configuration constants
const BASE_URL = 'http://localhost:8000';
const DEFAULT_TIMEOUT = 5000; // 5 seconds
const MARKET_RATES_TIMEOUT = 5000; // 5 seconds (increased for reliability)
const MAX_RETRIES = 2; // 2 retries for better reliability
const RETRY_DELAY = 1000; // 1 second base delay

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Sleep utility for retry delays
 */
const sleep = (ms: number): Promise<void> => 
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Calculate exponential backoff delay
 */
const getRetryDelay = (retryCount: number): number => {
  return RETRY_DELAY * Math.pow(2, retryCount);
};

/**
 * Check if error is retryable
 */
const isRetryableError = (error: AxiosError): boolean => {
  // Retry on network errors or 5xx server errors
  if (!error.response) {
    return true; // Network error
  }
  
  const status = error.response.status;
  return status >= 500 && status < 600;
};

/**
 * Create and configure Axios instance
 */
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: BASE_URL,
    timeout: DEFAULT_TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor for logging
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
        params: config.params,
        data: config.data,
      });
      return config;
    },
    (error: AxiosError) => {
      console.error('[API Request Error]', error);
      return Promise.reject(error);
    }
  );

  // Response interceptor for logging and error handling
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      console.log(`[API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
        status: response.status,
        data: response.data,
      });
      return response;
    },
    (error: AxiosError) => {
      console.error('[API Response Error]', {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message,
        data: error.response?.data,
      });
      return Promise.reject(error);
    }
  );

  return client;
};

// Create the API client instance
const apiClient = createApiClient();

/**
 * Generic retry wrapper for API calls
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  retries: number = MAX_RETRIES
): Promise<T> {
  let lastError: Error | undefined;
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      // Check if we should retry
      if (attempt < retries && error instanceof AxiosError && isRetryableError(error)) {
        const delay = getRetryDelay(attempt);
        console.log(`[API Retry] Attempt ${attempt + 1}/${retries + 1} failed. Retrying in ${delay}ms...`);
        await sleep(delay);
        continue;
      }
      
      // No more retries or non-retryable error
      break;
    }
  }
  
  // All retries exhausted
  throw lastError;
}

/**
 * Transform Axios error to ApiError
 */
const transformError = (error: unknown): ApiError => {
  if (error instanceof AxiosError) {
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.detail || error.message;
      return new ApiError(message, error.response.status, error);
    } else if (error.request) {
      // Request made but no response received
      return new ApiError('Network error: No response from server', undefined, error);
    } else {
      // Error in request setup
      return new ApiError(error.message, undefined, error);
    }
  }
  
  // Unknown error type
  return new ApiError('An unexpected error occurred', undefined, error as Error);
};

/**
 * Negotiate endpoint - Translate text and analyze sentiment
 * 
 * @param text - The text to translate
 * @param sourceLang - Source language code
 * @param targetLang - Target language code
 * @param currentProduct - Optional current product being negotiated
 * @param currentPrice - Optional current price being offered
 * @returns Promise with translated text, sentiment score, celebration flag, and AI suggestion
 * @throws ApiError on failure
 * 
 * Requirements: 9.1, 9.2, 9.3, 9.4, 13.2
 */
export async function negotiate(
  text: string,
  sourceLang: string,
  targetLang: string,
  currentProduct?: string,
  currentPrice?: number
): Promise<NegotiateResponse> {
  try {
    const request: NegotiateRequest = {
      text,
      source_lang: sourceLang,
      target_lang: targetLang,
      current_product: currentProduct,
      current_price: currentPrice,
    };

    const response = await withRetry(async () => {
      return await apiClient.post<NegotiateResponse>('/negotiate', request, {
        timeout: DEFAULT_TIMEOUT, // 5 seconds
      });
    });

    return response.data;
  } catch (error) {
    throw transformError(error);
  }
}

/**
 * Get market rates for all products
 * 
 * @returns Promise with market rates for all products
 * @throws ApiError on failure
 * 
 * Requirements: 10.1, 10.2, 10.3, 13.2
 */
export async function getMarketRates(): Promise<MarketRatesResponse> {
  try {
    const response = await withRetry(async () => {
      return await apiClient.get<MarketRatesResponse>('/market-rates', {
        timeout: MARKET_RATES_TIMEOUT, // 3 seconds
      });
    });

    return response.data;
  } catch (error) {
    throw transformError(error);
  }
}

/**
 * Export the API client instance for advanced usage
 */
export { apiClient };

/**
 * Export types for consumers
 */
export type { NegotiateRequest, NegotiateResponse, MarketRatesResponse };
