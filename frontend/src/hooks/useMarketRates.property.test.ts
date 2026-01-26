/**
 * Property-Based Tests for useMarketRates hook
 * 
 * Tests universal properties that should hold across all valid inputs
 * using fast-check for property-based testing.
 * 
 * Feature: samanvay-mandi
 */

import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fc from 'fast-check';
import { useMarketRates } from './useMarketRates';
import * as api from '../services/api';
import type { MarketRatesResponse, Product, CachedMarketRates } from '../types';

// Mock the API module
vi.mock('../services/api');

// Arbitrary for Product type
const productArbitrary = fc.constantFrom<Product>('Onion', 'Potato', 'Wheat', 'Rice', 'Tomato');

// Arbitrary for positive price values (realistic range: 1-200 rupees per kg)
const priceArbitrary = fc.float({ min: 1, max: 200, noNaN: true });

// Arbitrary for market rates response
const marketRatesResponseArbitrary = fc.record({
  rates: fc.record({
    Onion: priceArbitrary,
    Potato: priceArbitrary,
    Wheat: priceArbitrary,
    Rice: priceArbitrary,
    Tomato: priceArbitrary,
  }),
  timestamp: fc.date().map(d => d.toISOString()),
});

// Arbitrary for cached market rates
const cachedMarketRatesArbitrary = fc.record({
  rates: fc.record({
    Onion: priceArbitrary,
    Potato: priceArbitrary,
    Wheat: priceArbitrary,
    Rice: priceArbitrary,
    Tomato: priceArbitrary,
  }),
  timestamp: fc.integer({ min: Date.now() - 10 * 60 * 1000, max: Date.now() }),
  expiresAt: fc.integer({ min: Date.now(), max: Date.now() + 10 * 60 * 1000 }),
});

// Arbitrary for error messages
const errorMessageArbitrary = fc.oneof(
  fc.constant('Network error'),
  fc.constant('Timeout'),
  fc.constant('Server error'),
  fc.constant('Connection refused'),
  fc.string({ minLength: 5, maxLength: 50 })
);

describe('useMarketRates - Property-Based Tests', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    
    // Clear all mocks
    vi.clearAllMocks();
    
    // Use fake timers
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  /**
   * Property 8: Market Rate Fallback
   * 
   * **Validates: Requirements 4.5**
   * 
   * For any market rate fetch failure, the system should either display
   * cached rates from localStorage or show a fallback message, never
   * leaving the rate display empty.
   */
  describe('Property 8: Market Rate Fallback', () => {
    it('should use cached rates when API fails for any cached data', async () => {
      await fc.assert(
        fc.asyncProperty(
          cachedMarketRatesArbitrary,
          errorMessageArbitrary,
          async (cachedData, errorMessage) => {
            // Pre-populate cache with valid data
            localStorage.setItem('samanvay_market_rates', JSON.stringify(cachedData));

            // Mock API to fail
            vi.mocked(api.getMarketRates).mockRejectedValue(new Error(errorMessage));

            const { result, unmount } = renderHook(() => useMarketRates());

            // Wait for hook to complete
            await waitFor(() => {
              expect(result.current.isLoading).toBe(false);
            }, { timeout: 3000 });

            // Property: Should use cached rates (not empty)
            expect(result.current.rates).toEqual(cachedData.rates);
            
            // Property: Should have error set
            expect(result.current.error).not.toBeNull();
            
            // Property: Rates should never be empty when cache exists
            const rateValues = Object.values(result.current.rates);
            expect(rateValues.length).toBeGreaterThan(0);

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should set error state when API fails for any error type', async () => {
      await fc.assert(
        fc.asyncProperty(errorMessageArbitrary, async (errorMessage) => {
          // No cached data
          localStorage.clear();

          // Mock API to fail
          vi.mocked(api.getMarketRates).mockRejectedValue(new Error(errorMessage));

          const { result, unmount } = renderHook(() => useMarketRates());

          await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
          }, { timeout: 3000 });

          // Property: Error should be set for any API failure
          expect(result.current.error).not.toBeNull();
          expect(result.current.error?.message).toBeTruthy();

          // Cleanup
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should prefer fresh data over cache when API succeeds for any response', async () => {
      await fc.assert(
        fc.asyncProperty(
          cachedMarketRatesArbitrary,
          marketRatesResponseArbitrary,
          async (cachedData, freshResponse) => {
            // Ensure fresh data is different from cached data
            fc.pre(
              cachedData.rates.Onion !== freshResponse.rates.Onion ||
              cachedData.rates.Potato !== freshResponse.rates.Potato
            );

            // Pre-populate cache
            localStorage.setItem('samanvay_market_rates', JSON.stringify(cachedData));

            // Mock API to succeed with fresh data
            vi.mocked(api.getMarketRates).mockResolvedValue(freshResponse);

            const { result, unmount } = renderHook(() => useMarketRates());

            // Should initially show cached data
            expect(result.current.rates).toEqual(cachedData.rates);

            // Wait for fresh data to load
            await waitFor(() => {
              expect(result.current.isLoading).toBe(false);
            }, { timeout: 3000 });

            // Wait a bit more to ensure state updates
            await waitFor(() => {
              expect(api.getMarketRates).toHaveBeenCalled();
            });

            // Property: Should update to fresh data (not keep cached data)
            await waitFor(() => {
              expect(result.current.rates.Onion).toBe(freshResponse.rates.Onion);
              expect(result.current.rates.Potato).toBe(freshResponse.rates.Potato);
            }, { timeout: 3000 });

            // Property: Error should be null when API succeeds
            expect(result.current.error).toBeNull();

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should ignore expired cache and fetch fresh data for any expired cache', async () => {
      await fc.assert(
        fc.asyncProperty(
          cachedMarketRatesArbitrary,
          marketRatesResponseArbitrary,
          async (cachedData, freshResponse) => {
            // Make cache expired
            const expiredCache: CachedMarketRates = {
              ...cachedData,
              expiresAt: Date.now() - 1000, // Expired 1 second ago
            };

            localStorage.setItem('samanvay_market_rates', JSON.stringify(expiredCache));

            // Mock API to succeed
            vi.mocked(api.getMarketRates).mockResolvedValue(freshResponse);

            const { result, unmount } = renderHook(() => useMarketRates());

            // Should be loading (not using expired cache)
            expect(result.current.isLoading).toBe(true);

            await waitFor(() => {
              expect(result.current.isLoading).toBe(false);
            }, { timeout: 3000 });

            // Property: Should use fresh data (not expired cache)
            expect(result.current.rates).toEqual({
              Onion: freshResponse.rates.Onion,
              Potato: freshResponse.rates.Potato,
              Wheat: freshResponse.rates.Wheat,
              Rice: freshResponse.rates.Rice,
              Tomato: freshResponse.rates.Tomato,
            });

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should cache any successful API response', async () => {
      await fc.assert(
        fc.asyncProperty(marketRatesResponseArbitrary, async (response) => {
          // Clear cache
          localStorage.clear();

          // Mock API to succeed
          vi.mocked(api.getMarketRates).mockResolvedValue(response);

          const { result, unmount } = renderHook(() => useMarketRates());

          await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
          }, { timeout: 3000 });

          // Property: Should cache the response in localStorage
          const cached = localStorage.getItem('samanvay_market_rates');
          expect(cached).not.toBeNull();

          if (cached) {
            const data: CachedMarketRates = JSON.parse(cached);
            
            // Property: Cached rates should match API response
            expect(data.rates.Onion).toBe(response.rates.Onion);
            expect(data.rates.Potato).toBe(response.rates.Potato);
            expect(data.rates.Wheat).toBe(response.rates.Wheat);
            expect(data.rates.Rice).toBe(response.rates.Rice);
            expect(data.rates.Tomato).toBe(response.rates.Tomato);
            
            // Property: Cache should have expiration in the future
            expect(data.expiresAt).toBeGreaterThan(Date.now());
            
            // Property: Cache should have timestamp
            expect(data.timestamp).toBeDefined();
            expect(data.timestamp).toBeLessThanOrEqual(Date.now());
          }

          // Cleanup
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should handle localStorage errors gracefully for any response', async () => {
      await fc.assert(
        fc.asyncProperty(marketRatesResponseArbitrary, async (response) => {
          // Mock localStorage to throw errors
          const originalSetItem = Storage.prototype.setItem;
          Storage.prototype.setItem = vi.fn(() => {
            throw new Error('QuotaExceededError');
          });

          // Mock API to succeed
          vi.mocked(api.getMarketRates).mockResolvedValue(response);

          const { result, unmount } = renderHook(() => useMarketRates());

          await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
          }, { timeout: 3000 });

          // Property: Should still work even if caching fails
          expect(result.current.rates).toEqual({
            Onion: response.rates.Onion,
            Potato: response.rates.Potato,
            Wheat: response.rates.Wheat,
            Rice: response.rates.Rice,
            Tomato: response.rates.Tomato,
          });
          
          // Property: Should not have error (caching failure is not a user-facing error)
          expect(result.current.error).toBeNull();

          // Restore original
          Storage.prototype.setItem = originalSetItem;

          // Cleanup
          unmount();
        }),
        { numRuns: 50 }
      );
    });

    it('should provide all 5 products in rates for any successful response', async () => {
      await fc.assert(
        fc.asyncProperty(marketRatesResponseArbitrary, async (response) => {
          vi.mocked(api.getMarketRates).mockResolvedValue(response);

          const { result, unmount } = renderHook(() => useMarketRates());

          await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
          }, { timeout: 3000 });

          // Property: Should always have all 5 products
          const products: Product[] = ['Onion', 'Potato', 'Wheat', 'Rice', 'Tomato'];
          products.forEach(product => {
            expect(result.current.rates[product]).toBeDefined();
            expect(typeof result.current.rates[product]).toBe('number');
          });

          // Cleanup
          unmount();
        }),
        { numRuns: 100 }
      );
    });

    it('should handle missing products in API response by using 0', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.subarray(['Onion', 'Potato', 'Wheat', 'Rice', 'Tomato'], { minLength: 0, maxLength: 4 }),
          async (missingProducts) => {
            // Create response with some products missing
            const partialResponse: MarketRatesResponse = {
              rates: {
                Onion: 45.0,
                Potato: 20.0,
                Wheat: 25.0,
                Rice: 40.0,
                Tomato: 35.0,
              },
              timestamp: new Date().toISOString(),
            };

            // Remove some products
            missingProducts.forEach(product => {
              delete partialResponse.rates[product];
            });

            vi.mocked(api.getMarketRates).mockResolvedValue(partialResponse);

            const { result, unmount } = renderHook(() => useMarketRates());

            await waitFor(() => {
              expect(result.current.isLoading).toBe(false);
            }, { timeout: 3000 });

            // Property: Missing products should have value 0
            missingProducts.forEach(product => {
              expect(result.current.rates[product as Product]).toBe(0);
            });

            // Property: Present products should have their values
            const allProducts: Product[] = ['Onion', 'Potato', 'Wheat', 'Rice', 'Tomato'];
            const presentProducts = allProducts.filter(p => !missingProducts.includes(p));
            presentProducts.forEach(product => {
              expect(result.current.rates[product]).toBe(partialResponse.rates[product]);
            });

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * Additional Property: Auto-refresh Consistency
   * 
   * The hook should consistently refresh rates every 5 minutes regardless
   * of success or failure of previous fetches.
   */
  describe('Additional Property: Auto-refresh Consistency', () => {
    it('should auto-refresh after 5 minutes for any initial response', async () => {
      await fc.assert(
        fc.asyncProperty(
          marketRatesResponseArbitrary,
          marketRatesResponseArbitrary,
          async (firstResponse, secondResponse) => {
            // Ensure responses are different
            fc.pre(firstResponse.rates.Onion !== secondResponse.rates.Onion);

            let callCount = 0;
            vi.mocked(api.getMarketRates).mockImplementation(async () => {
              callCount++;
              return callCount === 1 ? firstResponse : secondResponse;
            });

            const { result, unmount } = renderHook(() => useMarketRates());

            // Wait for initial fetch
            await waitFor(() => {
              expect(result.current.isLoading).toBe(false);
            }, { timeout: 3000 });

            expect(result.current.rates.Onion).toBe(firstResponse.rates.Onion);
            expect(callCount).toBe(1);

            // Advance time by 5 minutes
            vi.advanceTimersByTime(5 * 60 * 1000);

            // Wait for refresh
            await waitFor(() => {
              expect(callCount).toBe(2);
            }, { timeout: 3000 });

            // Property: Should have refreshed data
            await waitFor(() => {
              expect(result.current.rates.Onion).toBe(secondResponse.rates.Onion);
            }, { timeout: 3000 });

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 30 }
      );
    });

    it('should continue auto-refresh even after errors', async () => {
      await fc.assert(
        fc.asyncProperty(
          errorMessageArbitrary,
          marketRatesResponseArbitrary,
          async (errorMessage, successResponse) => {
            let callCount = 0;
            vi.mocked(api.getMarketRates).mockImplementation(async () => {
              callCount++;
              if (callCount === 1) {
                throw new Error(errorMessage);
              }
              return successResponse;
            });

            const { result, unmount } = renderHook(() => useMarketRates());

            // Wait for initial fetch (which fails)
            await waitFor(() => {
              expect(result.current.isLoading).toBe(false);
            }, { timeout: 3000 });

            expect(result.current.error).not.toBeNull();
            expect(callCount).toBe(1);

            // Advance time by 5 minutes
            vi.advanceTimersByTime(5 * 60 * 1000);

            // Wait for refresh
            await waitFor(() => {
              expect(callCount).toBe(2);
            }, { timeout: 3000 });

            // Property: Should retry and succeed
            await waitFor(() => {
              expect(result.current.error).toBeNull();
              expect(result.current.rates.Onion).toBe(successResponse.rates.Onion);
            }, { timeout: 3000 });

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 30 }
      );
    });
  });

  /**
   * Additional Property: Refetch Functionality
   * 
   * The refetch function should always trigger a new API call and update
   * the rates regardless of cache state.
   */
  describe('Additional Property: Refetch Functionality', () => {
    it('should fetch fresh data on refetch for any cached state', async () => {
      await fc.assert(
        fc.asyncProperty(
          cachedMarketRatesArbitrary,
          marketRatesResponseArbitrary,
          async (cachedData, freshResponse) => {
            // Ensure fresh data is different
            fc.pre(cachedData.rates.Onion !== freshResponse.rates.Onion);

            // Pre-populate cache
            localStorage.setItem('samanvay_market_rates', JSON.stringify(cachedData));

            vi.mocked(api.getMarketRates).mockResolvedValue(freshResponse);

            const { result, unmount } = renderHook(() => useMarketRates());

            // Wait for initial load
            await waitFor(() => {
              expect(result.current.isLoading).toBe(false);
            }, { timeout: 3000 });

            const initialCallCount = vi.mocked(api.getMarketRates).mock.calls.length;

            // Manually refetch
            await result.current.refetch();

            // Property: Should call API again
            expect(vi.mocked(api.getMarketRates).mock.calls.length).toBe(initialCallCount + 1);

            // Property: Should update to fresh data
            await waitFor(() => {
              expect(result.current.rates.Onion).toBe(freshResponse.rates.Onion);
            }, { timeout: 3000 });

            // Cleanup
            unmount();
          }
        ),
        { numRuns: 50 }
      );
    });
  });
});
