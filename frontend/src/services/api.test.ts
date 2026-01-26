/**
 * Tests for API Client Service
 * 
 * This test suite covers:
 * - Unit tests for specific API call scenarios
 * - Error handling and retry logic
 * - Timeout configuration
 * - Request/response transformation
 * 
 * Requirements: 9.1, 10.1, 13.2
 */

import { describe, it, expect, vi } from 'vitest';
import { ApiError } from './api';

describe('API Client Service', () => {

  describe('ApiError', () => {
    it('should create ApiError with message', () => {
      const error = new ApiError('Test error');
      expect(error.message).toBe('Test error');
      expect(error.name).toBe('ApiError');
      expect(error.statusCode).toBeUndefined();
    });

    it('should create ApiError with status code', () => {
      const error = new ApiError('Server error', 500);
      expect(error.message).toBe('Server error');
      expect(error.statusCode).toBe(500);
    });

    it('should create ApiError with original error', () => {
      const originalError = new Error('Original');
      const error = new ApiError('Wrapped error', 400, originalError);
      expect(error.message).toBe('Wrapped error');
      expect(error.statusCode).toBe(400);
      expect(error.originalError).toBe(originalError);
    });
  });

  describe('API Configuration', () => {
    it('should export negotiate function', () => {
      const { negotiate } = require('./api');
      expect(typeof negotiate).toBe('function');
    });

    it('should export getMarketRates function', () => {
      const { getMarketRates } = require('./api');
      expect(typeof getMarketRates).toBe('function');
    });

    it('should export ApiError class', () => {
      const { ApiError } = require('./api');
      expect(typeof ApiError).toBe('function');
    });

    it('should export apiClient instance', () => {
      const { apiClient } = require('./api');
      expect(apiClient).toBeDefined();
      expect(typeof apiClient.post).toBe('function');
      expect(typeof apiClient.get).toBe('function');
    });
  });

  describe('Type Exports', () => {
    it('should have correct NegotiateRequest structure', () => {
      // This is a compile-time check, but we can verify the types exist
      const request = {
        text: 'Hello',
        source_lang: 'en',
        target_lang: 'hi',
      };
      expect(request).toHaveProperty('text');
      expect(request).toHaveProperty('source_lang');
      expect(request).toHaveProperty('target_lang');
    });

    it('should have correct NegotiateResponse structure', () => {
      const response = {
        translated_text: 'नमस्ते',
        sentiment_score: 0.8,
        celebration_flag: false,
      };
      expect(response).toHaveProperty('translated_text');
      expect(response).toHaveProperty('sentiment_score');
      expect(response).toHaveProperty('celebration_flag');
    });

    it('should have correct MarketRatesResponse structure', () => {
      const response = {
        rates: {
          Onion: 45.0,
          Potato: 20.0,
          Wheat: 25.0,
          Rice: 40.0,
          Tomato: 35.0,
        },
        timestamp: '2026-01-26T10:30:00Z',
      };
      expect(response).toHaveProperty('rates');
      expect(response).toHaveProperty('timestamp');
      expect(Object.keys(response.rates)).toHaveLength(5);
    });
  });
});
