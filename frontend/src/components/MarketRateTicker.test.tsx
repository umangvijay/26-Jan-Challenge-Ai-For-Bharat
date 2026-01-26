import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MarketRateTicker } from './MarketRateTicker';
import * as useMarketRatesModule from '../hooks/useMarketRates';

// Mock the useMarketRates hook
vi.mock('../hooks/useMarketRates');

describe('MarketRateTicker Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display loader while loading', () => {
    vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
      rates: {},
      isLoading: true,
      error: null,
      refetch: vi.fn(),
    });

    render(<MarketRateTicker />);
    
    expect(screen.getByText(/Loading market rates/i)).toBeInTheDocument();
  });

  it('should display error message on failure', () => {
    vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
      rates: {},
      isLoading: false,
      error: new Error('Network error'),
      refetch: vi.fn(),
    });

    render(<MarketRateTicker />);
    
    expect(screen.getByText(/Unable to load market rates/i)).toBeInTheDocument();
  });

  it('should display all 5 product rates', () => {
    vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
      rates: {
        Onion: 45.0,
        Potato: 20.0,
        Wheat: 25.0,
        Rice: 40.0,
        Tomato: 35.0,
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<MarketRateTicker />);
    
    expect(screen.getByText('Onion')).toBeInTheDocument();
    expect(screen.getByText('Potato')).toBeInTheDocument();
    expect(screen.getByText('Wheat')).toBeInTheDocument();
    expect(screen.getByText('Rice')).toBeInTheDocument();
    expect(screen.getByText('Tomato')).toBeInTheDocument();
  });

  it('should display prices in green with currency symbol and per Kg', () => {
    vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
      rates: {
        Onion: 45.0,
        Potato: 20.0,
        Wheat: 25.0,
        Rice: 40.0,
        Tomato: 35.0,
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<MarketRateTicker />);
    
    const onionPrice = screen.getByText(/₹45\.00 per Kg/i);
    expect(onionPrice).toBeInTheDocument();
    expect(onionPrice.className).toContain('text-green-700');
  });

  it('should format prices with 2 decimal places', () => {
    vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
      rates: {
        Onion: 45.567,
        Potato: 20.1,
        Wheat: 25,
        Rice: 40.99,
        Tomato: 35.5,
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<MarketRateTicker />);
    
    expect(screen.getByText(/₹45\.57 per Kg/i)).toBeInTheDocument();
    expect(screen.getByText(/₹20\.10 per Kg/i)).toBeInTheDocument();
    expect(screen.getByText(/₹25\.00 per Kg/i)).toBeInTheDocument();
  });

  it('should display N/A for missing rates', () => {
    vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
      rates: {
        Onion: 45.0,
        Potato: 20.0,
        // Wheat, Rice, Tomato missing
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<MarketRateTicker />);
    
    const naElements = screen.getAllByText('N/A');
    expect(naElements.length).toBeGreaterThan(0);
  });

  it('should display title "Today\'s Market Rates"', () => {
    vi.spyOn(useMarketRatesModule, 'useMarketRates').mockReturnValue({
      rates: {
        Onion: 45.0,
        Potato: 20.0,
        Wheat: 25.0,
        Rice: 40.0,
        Tomato: 35.0,
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<MarketRateTicker />);
    
    expect(screen.getByText("Today's Market Rates")).toBeInTheDocument();
  });
});
