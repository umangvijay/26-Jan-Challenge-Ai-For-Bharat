import React from 'react';
import AshokaChakraLoader from './AshokaChakraLoader';
import { Product } from '../types';
import { useMarketRates } from '../hooks/useMarketRates';

/**
 * MarketRateTicker Component
 * 
 * Displays rates from useMarketRates hook
 * Styles prices in green (text-green-700)
 * Formats with currency symbol and "per Kg"
 * Shows AshokaChakraLoader while loading
 * Displays error message on failure
 * 
 * Requirements: 4.2, 4.3, 4.4
 */
export const MarketRateTicker: React.FC = () => {
  const { rates, isLoading, error } = useMarketRates();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-2 p-4">
        <AshokaChakraLoader size="sm" />
        <p className="text-sm text-gray-600">Loading market rates...</p>
      </div>
    );
  }

  if (error) {
    // Show error but still display rates if available from cache
    const hasRates = Object.keys(rates).length > 0 && rates.Onion !== undefined;
    
    if (!hasRates) {
      return (
        <div className="flex flex-col items-center gap-2 p-4 bg-red-50 border border-red-300 rounded-lg">
          <p className="text-sm text-red-600">
            ⚠️ Unable to load market rates. Please check if backend is running.
          </p>
        </div>
      );
    }
    
    // Show warning banner but display cached rates below
    return (
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="w-full p-2 bg-yellow-50 border border-yellow-300 rounded-lg">
          <p className="text-xs text-yellow-700 text-center">
            ⚠️ Using cached rates. Unable to fetch latest data.
          </p>
        </div>
        
        <h2 className="text-lg font-semibold text-gray-700">Today's Market Rates (Cached)</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full">
          {products.map((product) => {
            const rate = rates[product];
            
            return (
              <div
                key={product}
                className="flex flex-col items-center p-3 bg-white border border-gray-200 rounded-lg shadow-sm"
              >
                <span className="text-sm font-medium text-gray-600 mb-1">{product}</span>
                {rate !== undefined ? (
                  <span className="text-lg font-bold text-green-700">
                    ₹{rate.toFixed(2)} per Kg
                  </span>
                ) : (
                  <span className="text-sm text-gray-400">N/A</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const products: Product[] = ['Onion', 'Potato', 'Wheat', 'Rice', 'Tomato'];

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <h2 className="text-lg font-semibold text-gray-700">Today's Market Rates</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full">
        {products.map((product) => {
          const rate = rates[product];
          
          return (
            <div
              key={product}
              className="flex flex-col items-center p-3 bg-white border border-gray-200 rounded-lg shadow-sm"
            >
              <span className="text-sm font-medium text-gray-600 mb-1">{product}</span>
              {rate !== undefined ? (
                <span className="text-lg font-bold text-green-700">
                  ₹{rate.toFixed(2)} per Kg
                </span>
              ) : (
                <span className="text-sm text-gray-400">N/A</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
