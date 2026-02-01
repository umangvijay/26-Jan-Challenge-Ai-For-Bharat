/**
 * useMarketRates Hook
 * 
 * Fetches market rates from the API, caches them in localStorage with expiration,
 * provides fallback to cached data on error, and auto-refreshes every 5 minutes.
 * 
 * Requirements: 4.1, 4.5
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { getMarketRates } from '../services/api';
import type { Product, CachedMarketRates } from '../types';

// Constants
const CACHE_KEY = 'samanvay_market_rates';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds
const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes in milliseconds

export interface UseMarketRatesReturn {
  rates: Record<Product, number>;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Load cached rates from localStorage
 * 
 * @returns Cached rates if valid, null otherwise
 */
function loadCachedRates(): Record<Product, number> | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) {
      return null;
    }

    const data: CachedMarketRates = JSON.parse(cached);
    
    // Check if cache is still valid
    if (Date.now() > data.expiresAt) {
      // Cache expired, remove it
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return data.rates;
  } catch (error) {
    console.error('[useMarketRates] Error loading cached rates:', error);
    return null;
  }
}

/**
 * Save rates to localStorage with expiration
 * 
 * @param rates - Market rates to cache
 */
function saveCachedRates(rates: Record<Product, number>): void {
  try {
    const data: CachedMarketRates = {
      rates,
      timestamp: Date.now(),
      expiresAt: Date.now() + CACHE_DURATION,
    };
    
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('[useMarketRates] Error saving cached rates:', error);
  }
}

/**
 * Custom hook for fetching and managing market rates
 * 
 * @returns {UseMarketRatesReturn} Market rates state and controls
 */
export function useMarketRates(): UseMarketRatesReturn {
  const [rates, setRates] = useState<Record<Product, number>>({} as Record<Product, number>);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  /**
   * Fetch rates from API
   */
  const fetchRates = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await getMarketRates();
      
      // Convert response rates to Product-keyed record
      const productRates: Record<Product, number> = {
        Onion: response.rates.Onion || 0,
        Potato: response.rates.Potato || 0,
        Wheat: response.rates.Wheat || 0,
        Rice: response.rates.Rice || 0,
        Tomato: response.rates.Tomato || 0,
      };

      if (isMountedRef.current) {
        setRates(productRates);
        setIsLoading(false);
        
        // Cache the rates
        saveCachedRates(productRates);
      }
    } catch (err) {
      console.error('[useMarketRates] Error fetching rates:', err);
      
      if (isMountedRef.current) {
        setError(err instanceof Error ? err : new Error('Failed to fetch market rates'));
        
        // Try to load cached rates as fallback
        const cachedRates = loadCachedRates();
        if (cachedRates) {
          console.log('[useMarketRates] Using cached rates as fallback');
          setRates(cachedRates);
        }
        
        setIsLoading(false);
      }
    }
  }, []);

  /**
   * Refetch rates manually
   */
  const refetch = useCallback(async () => {
    await fetchRates();
  }, [fetchRates]);

  // Initial fetch and setup auto-refresh
  useEffect(() => {
    isMountedRef.current = true;

    // Try to load cached rates first for immediate display
    const cachedRates = loadCachedRates();
    if (cachedRates) {
      setRates(cachedRates);
      setIsLoading(false);
    }

    // Add a small delay before first fetch to ensure backend is ready
    const initialFetchTimer = setTimeout(() => {
      fetchRates();
    }, 500); // 500ms delay

    // Set up auto-refresh interval
    refreshIntervalRef.current = setInterval(() => {
      fetchRates();
    }, REFRESH_INTERVAL);

    // Cleanup on unmount
    return () => {
      isMountedRef.current = false;
      clearTimeout(initialFetchTimer);
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [fetchRates]);

  return {
    rates,
    isLoading,
    error,
    refetch,
  };
}
