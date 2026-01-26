/**
 * Unit tests for useMarketRates hook
 * 
 * Tests specific examples and edge cases for market rates fetching,
 * caching, and error handling.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useMarketRates } from './useMarketRates';
import * as api from '../services/api';
import type { MarketRatesResponse } from '../types';

// Mock the API module
vi.mock('../services/api');

describe('useMarketRates', () => {
  const mockRatesResponse: MarketRatesResponse = {
    rates: {
      Onion: 45.0,
      Potato: 20.0,
      Wheat: 25.0,
      Rice: 40.0,
      Tomato: 35.0,
    },
    timestamp: '2026-01-26T10:30:00Z',
  };

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    
    // Clear all mocks
    vi.clearAllMocks();
    
    // Reset timers
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should fetch rates on mount', async () => {
    vi.mocked(api.getMarketRates).mockResolvedValue(mockRatesResponse);

    const { result } = renderHook(() => useMarketRates());

    // Initially loading
    expect(result.current.isLoading).toBe(true);
    expect(result.current.error).toBe(null);

    // Wait for fetch to complete
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Check rates are set correctly
    expect(result.current.rates).toEqual({
      Onion: 45.0,
      Potato: 20.0,
      Wheat: 25.0,
      Rice: 40.0,
      Tomato: 35.0,
    });
    expect(result.current.error).toBe(null);
    expect(api.getMarketRates).toHaveBeenCalledTimes(1);
  });

  it('should cache rates in localStorage', async () => {
    vi.mocked(api.getMarketRates).mockResolvedValue(mockRatesResponse);

    const { result } = renderHook(() => useMarketRates());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Check localStorage has cached data
    const cached = localStorage.getItem('samanvay_market_rates');
    expect(cached).not.toBe(null);

    if (cached) {
      const data = JSON.parse(cached);
      expect(data.rates).toEqual({
        Onion: 45.0,
        Potato: 20.0,
        Wheat: 25.0,
        Rice: 40.0,
        Tomato: 35.0,
      });
      expect(data.timestamp).toBeDefined();
      expect(data.expiresAt).toBeDefined();
      expect(data.expiresAt).toBeGreaterThan(Date.now());
    }
  });

  it('should load cached rates immediately if available', async () => {
    // Pre-populate cache
    const cachedData = {
      rates: {
        Onion: 50.0,
        Potato: 25.0,
        Wheat: 30.0,
        Rice: 45.0,
        Tomato: 40.0,
      },
      timestamp: Date.now(),
      expiresAt: Date.now() + 5 * 60 * 1000,
    };
    localStorage.setItem('samanvay_market_rates', JSON.stringify(cachedData));

    vi.mocked(api.getMarketRates).mockResolvedValue(mockRatesResponse);

    const { result } = renderHook(() => useMarketRates());

    // Should immediately have cached rates
    expect(result.current.rates).toEqual(cachedData.rates);
    expect(result.current.isLoading).toBe(false);

    // Wait for fresh fetch to complete
    await waitFor(() => {
      expect(api.getMarketRates).toHaveBeenCalled();
    });

    // Should update to fresh rates
    await waitFor(() => {
      expect(result.current.rates).toEqual({
        Onion: 45.0,
        Potato: 20.0,
        Wheat: 25.0,
        Rice: 40.0,
        Tomato: 35.0,
      });
    });
  });

  it('should fallback to cached rates on API error', async () => {
    // Pre-populate cache
    const cachedData = {
      rates: {
        Onion: 50.0,
        Potato: 25.0,
        Wheat: 30.0,
        Rice: 45.0,
        Tomato: 40.0,
      },
      timestamp: Date.now(),
      expiresAt: Date.now() + 5 * 60 * 1000,
    };
    localStorage.setItem('samanvay_market_rates', JSON.stringify(cachedData));

    // Mock API to fail
    vi.mocked(api.getMarketRates).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useMarketRates());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Should use cached rates
    expect(result.current.rates).toEqual(cachedData.rates);
    expect(result.current.error).not.toBe(null);
    expect(result.current.error?.message).toBe('Network error');
  });

  it('should handle API error with no cached data', async () => {
    vi.mocked(api.getMarketRates).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useMarketRates());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Should have error and empty rates
    expect(result.current.error).not.toBe(null);
    expect(result.current.error?.message).toBe('Network error');
    expect(result.current.rates).toEqual({});
  });

  it('should ignore expired cached data', async () => {
    // Pre-populate cache with expired data
    const expiredData = {
      rates: {
        Onion: 50.0,
        Potato: 25.0,
        Wheat: 30.0,
        Rice: 45.0,
        Tomato: 40.0,
      },
      timestamp: Date.now() - 10 * 60 * 1000, // 10 minutes ago
      expiresAt: Date.now() - 5 * 60 * 1000, // Expired 5 minutes ago
    };
    localStorage.setItem('samanvay_market_rates', JSON.stringify(expiredData));

    vi.mocked(api.getMarketRates).mockResolvedValue(mockRatesResponse);

    const { result } = renderHook(() => useMarketRates());

    // Should not use expired cache
    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Should have fresh rates
    expect(result.current.rates).toEqual({
      Onion: 45.0,
      Potato: 20.0,
      Wheat: 25.0,
      Rice: 40.0,
      Tomato: 35.0,
    });
  });

  it('should auto-refresh rates every 5 minutes', async () => {
    vi.mocked(api.getMarketRates).mockResolvedValue(mockRatesResponse);

    const { result } = renderHook(() => useMarketRates());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(api.getMarketRates).toHaveBeenCalledTimes(1);

    // Advance time by 5 minutes
    vi.advanceTimersByTime(5 * 60 * 1000);

    await waitFor(() => {
      expect(api.getMarketRates).toHaveBeenCalledTimes(2);
    });

    // Advance time by another 5 minutes
    vi.advanceTimersByTime(5 * 60 * 1000);

    await waitFor(() => {
      expect(api.getMarketRates).toHaveBeenCalledTimes(3);
    });
  });

  it('should support manual refetch', async () => {
    vi.mocked(api.getMarketRates).mockResolvedValue(mockRatesResponse);

    const { result } = renderHook(() => useMarketRates());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(api.getMarketRates).toHaveBeenCalledTimes(1);

    // Manually refetch
    await result.current.refetch();

    expect(api.getMarketRates).toHaveBeenCalledTimes(2);
  });

  it('should handle missing products in API response', async () => {
    const incompleteResponse: MarketRatesResponse = {
      rates: {
        Onion: 45.0,
        Potato: 20.0,
        // Missing Wheat, Rice, Tomato
      },
      timestamp: '2026-01-26T10:30:00Z',
    };

    vi.mocked(api.getMarketRates).mockResolvedValue(incompleteResponse);

    const { result } = renderHook(() => useMarketRates());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Should fill missing products with 0
    expect(result.current.rates).toEqual({
      Onion: 45.0,
      Potato: 20.0,
      Wheat: 0,
      Rice: 0,
      Tomato: 0,
    });
  });

  it('should cleanup interval on unmount', async () => {
    vi.mocked(api.getMarketRates).mockResolvedValue(mockRatesResponse);

    const { result, unmount } = renderHook(() => useMarketRates());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(api.getMarketRates).toHaveBeenCalledTimes(1);

    // Unmount the hook
    unmount();

    // Advance time by 5 minutes
    vi.advanceTimersByTime(5 * 60 * 1000);

    // Should not call API again after unmount
    expect(api.getMarketRates).toHaveBeenCalledTimes(1);
  });

  it('should handle localStorage errors gracefully', async () => {
    // Mock localStorage to throw errors
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = vi.fn(() => {
      throw new Error('QuotaExceededError');
    });

    vi.mocked(api.getMarketRates).mockResolvedValue(mockRatesResponse);

    const { result } = renderHook(() => useMarketRates());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Should still work even if caching fails
    expect(result.current.rates).toEqual({
      Onion: 45.0,
      Potato: 20.0,
      Wheat: 25.0,
      Rice: 40.0,
      Tomato: 35.0,
    });
    expect(result.current.error).toBe(null);

    // Restore original
    Storage.prototype.setItem = originalSetItem;
  });
});
