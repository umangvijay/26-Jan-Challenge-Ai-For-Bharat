import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import * as fc from 'fast-check';
import { MarketRateTicker } from './MarketRateTicker';
import * as useMarketRatesModule from '../hooks/useMarketRates';
import { Product } from '../types';

// Mock the useMarketRates hook
vi.mock('../hooks/useMarketRates');

const VALID_PRODUCTS: Product[] = ['Onion', 'Potato', 'Wheat', 'Rice', 'Tomato'];

describe('MarketRateTicker Property Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * Property 7: Market Rate Formatting
   * For any market rate display, the rendered text should include a currency symbol, 
   * the numeric price value, and the unit "per Kg", and should be styled with 
   * green color (text-green-700).
   * 
   * **Validates: Requirements 4.3, 4.4**
   */
  it('Property 7: should format any market rate with currency, value, and unit', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 1, max: 1000, noNaN: true }),
        fc.float({ min: 1, max: 1000, noNaN: true }),
        fc.float({ min: 1, max: 1000, noNaN: true }),
        fc.float({ min: 1, max: 1000, noNaN: true }),
        fc.float({ min: 1, max: 1000, noNaN: true }),
        (onionPrice, potatoPrice, wheatPrice, ricePrice, tomatoPrice) => {
          vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
            rates: {
              Onion: onionPrice,
              Potato: potatoPrice,
              Wheat: wheatPrice,
              Rice: ricePrice,
              Tomato: tomatoPrice,
            },
            isLoading: false,
            error: null,
            refetch: vi.fn(),
          });

          render(<MarketRateTicker />);

          // Check each product has proper formatting
          VALID_PRODUCTS.forEach((product) => {
            const rates = {
              Onion: onionPrice,
              Potato: potatoPrice,
              Wheat: wheatPrice,
              Rice: ricePrice,
              Tomato: tomatoPrice,
            };
            const price = rates[product];
            
            // Find the price element
            const priceText = screen.getByText(new RegExp(`₹${price.toFixed(2)} per Kg`, 'i'));
            
            // Should have green color
            expect(priceText.className).toContain('text-green-700');
            
            // Should contain currency symbol
            expect(priceText.textContent).toContain('₹');
            
            // Should contain "per Kg"
            expect(priceText.textContent).toContain('per Kg');
          });
        }
      ),
      { numRuns: 50 } // Reduced runs due to complexity
    );
  });

  /**
   * Additional property: Loading state should always show loader
   */
  it('should display loader for any loading state', () => {
    fc.assert(
      fc.property(
        fc.constant(true),
        (isLoading) => {
          vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
            rates: {},
            isLoading,
            error: null,
            refetch: vi.fn(),
          });

          render(<MarketRateTicker />);

          expect(screen.getByText(/Loading market rates/i)).toBeInTheDocument();
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Additional property: Error state should always show error message
   */
  it('should display error message for any error', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        (errorMessage) => {
          vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
            rates: {},
            isLoading: false,
            error: new Error(errorMessage),
            refetch: vi.fn(),
          });

          render(<MarketRateTicker />);

          expect(screen.getByText(/Unable to load market rates/i)).toBeInTheDocument();
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Additional property: All products should always be displayed
   */
  it('should display all 5 products for any rate values', () => {
    fc.assert(
      fc.property(
        fc.record({
          Onion: fc.float({ min: 1, max: 1000, noNaN: true }),
          Potato: fc.float({ min: 1, max: 1000, noNaN: true }),
          Wheat: fc.float({ min: 1, max: 1000, noNaN: true }),
          Rice: fc.float({ min: 1, max: 1000, noNaN: true }),
          Tomato: fc.float({ min: 1, max: 1000, noNaN: true }),
        }),
        (rates) => {
          vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
            rates,
            isLoading: false,
            error: null,
            refetch: vi.fn(),
          });

          render(<MarketRateTicker />);

          // All products should be present
          VALID_PRODUCTS.forEach((product) => {
            expect(screen.getByText(product)).toBeInTheDocument();
          });
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Additional property: Prices should always be formatted with 2 decimal places
   */
  it('should format any price with exactly 2 decimal places', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 1, max: 1000, noNaN: true }),
        (price) => {
          vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
            rates: {
              Onion: price,
              Potato: 20,
              Wheat: 25,
              Rice: 40,
              Tomato: 35,
            },
            isLoading: false,
            error: null,
            refetch: vi.fn(),
          });

          render(<MarketRateTicker />);

          // Check that price is formatted with 2 decimal places
          const formattedPrice = price.toFixed(2);
          expect(screen.getByText(new RegExp(`₹${formattedPrice} per Kg`, 'i'))).toBeInTheDocument();
        }
      ),
      { numRuns: 100 }
    );
  });
});
