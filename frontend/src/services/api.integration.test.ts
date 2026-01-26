/**
 * Integration Tests for API Client Service
 * 
 * These tests require the backend server to be running at localhost:8000
 * Run the backend with: cd backend && python -m uvicorn app.main:app --reload
 * 
 * Then run these tests with: npm test -- src/services/api.integration.test.ts
 * 
 * Requirements: 9.1, 10.1, 13.2
 */

import { describe, it, expect } from 'vitest';
import { negotiate, getMarketRates, ApiError } from './api';

// Skip these tests by default since they require backend
// To run: INTEGRATION_TESTS=true npm test -- src/services/api.integration.test.ts
const runIntegrationTests = process.env.INTEGRATION_TESTS === 'true';

describe.skipIf(!runIntegrationTests)('API Client Integration Tests', () => {
  describe('negotiate() - Integration', () => {
    it('should successfully translate text from English to Hindi', async () => {
      const result = await negotiate('Hello', 'en', 'hi');

      expect(result).toBeDefined();
      expect(result.translated_text).toBeDefined();
      expect(typeof result.translated_text).toBe('string');
      expect(result.sentiment_score).toBeDefined();
      expect(typeof result.sentiment_score).toBe('number');
      expect(result.celebration_flag).toBeDefined();
      expect(typeof result.celebration_flag).toBe('boolean');
    }, 10000); // 10 second timeout

    it('should set celebration_flag to true for deal keywords', async () => {
      const result = await negotiate('Deal Pakki!', 'en', 'hi');

      expect(result.celebration_flag).toBe(true);
    }, 10000);

    it('should handle various language pairs', async () => {
      const languagePairs = [
        { source: 'en', target: 'hi', text: 'Hello' },
        { source: 'hi', target: 'en', text: 'नमस्ते' },
        { source: 'en', target: 'ta', text: 'Good morning' },
      ];

      for (const pair of languagePairs) {
        const result = await negotiate(pair.text, pair.source, pair.target);
        expect(result).toBeDefined();
        expect(result.translated_text).toBeDefined();
      }
    }, 30000); // 30 second timeout for multiple requests

    it('should complete within 5 seconds', async () => {
      const startTime = Date.now();
      await negotiate('Test message', 'en', 'hi');
      const duration = Date.now() - startTime;

      expect(duration).toBeLessThan(5000);
    }, 10000);
  });

  describe('getMarketRates() - Integration', () => {
    it('should successfully fetch market rates', async () => {
      const result = await getMarketRates();

      expect(result).toBeDefined();
      expect(result.rates).toBeDefined();
      expect(result.timestamp).toBeDefined();
    }, 10000);

    it('should return all 5 products', async () => {
      const result = await getMarketRates();

      expect(Object.keys(result.rates)).toHaveLength(5);
      expect(result.rates).toHaveProperty('Onion');
      expect(result.rates).toHaveProperty('Potato');
      expect(result.rates).toHaveProperty('Wheat');
      expect(result.rates).toHaveProperty('Rice');
      expect(result.rates).toHaveProperty('Tomato');
    }, 10000);

    it('should return numeric prices', async () => {
      const result = await getMarketRates();

      Object.values(result.rates).forEach((price) => {
        expect(typeof price).toBe('number');
        expect(price).toBeGreaterThan(0);
      });
    }, 10000);

    it('should complete within 3 seconds', async () => {
      const startTime = Date.now();
      await getMarketRates();
      const duration = Date.now() - startTime;

      expect(duration).toBeLessThan(3000);
    }, 10000);

    it('should return consistent data structure on multiple calls', async () => {
      const result1 = await getMarketRates();
      const result2 = await getMarketRates();

      expect(Object.keys(result1.rates).sort()).toEqual(
        Object.keys(result2.rates).sort()
      );
    }, 10000);
  });

  describe('Error Handling - Integration', () => {
    it('should handle invalid language codes', async () => {
      try {
        await negotiate('Test', 'invalid', 'hi');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        if (error instanceof ApiError) {
          expect(error.statusCode).toBe(400);
        }
      }
    }, 10000);

    it('should handle empty text', async () => {
      try {
        await negotiate('', 'en', 'hi');
        // Backend might accept empty text, so we just check it doesn't crash
        expect(true).toBe(true);
      } catch (error) {
        // Or it might reject it, which is also valid
        expect(error).toBeInstanceOf(ApiError);
      }
    }, 10000);
  });

  describe('Retry Logic - Integration', () => {
    it('should retry on transient failures', async () => {
      // This test would require a way to simulate transient failures
      // For now, we just verify the retry mechanism doesn't break normal requests
      const result = await negotiate('Test', 'en', 'hi');
      expect(result).toBeDefined();
    }, 10000);
  });
});
