import React, { useState } from 'react';
import { RoleToggle } from './RoleToggle';
import { ProductGrid } from './ProductGrid';
import { QuantityInput } from './QuantityInput';
import { LanguageSelector } from './LanguageSelector';
import { MarketRateTicker } from './MarketRateTicker';
import { Role, Product, Language, SessionConfig } from '../types';

interface DashboardProps {
  onStartNegotiation: (config: SessionConfig) => void;
}

/**
 * Dashboard Component
 * 
 * Initial configuration interface
 * Integrates all sub-components:
 * - RoleToggle
 * - ProductGrid
 * - QuantityInput
 * - LanguageSelector
 * - MarketRateTicker
 * 
 * Manages dashboard state and validates configuration before allowing navigation
 * 
 * Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5
 */
export const Dashboard: React.FC<DashboardProps> = ({ onStartNegotiation }) => {
  const [selectedRole, setSelectedRole] = useState<Role>('farmer');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState<number>(0);
  const [myLanguage, setMyLanguage] = useState<Language>('en');
  const [theirLanguage, setTheirLanguage] = useState<Language>('hi');
  const [location, setLocation] = useState<string>('');
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'card'>('cash');

  // Validation
  const isConfigValid = 
    selectedProduct !== null &&
    quantity > 0 &&
    myLanguage !== theirLanguage;

  const handleStartNegotiation = () => {
    if (!isConfigValid || !selectedProduct) {
      return;
    }

    const config: SessionConfig = {
      role: selectedRole,
      product: selectedProduct,
      quantity,
      myLanguage,
      theirLanguage,
    };

    onStartNegotiation(config);
  };

  // Error messages
  const getValidationErrors = (): string[] => {
    const errors: string[] = [];
    
    if (!selectedProduct) {
      errors.push('Please select a product');
    }
    
    if (quantity <= 0) {
      errors.push('Please enter a valid quantity');
    }
    
    if (myLanguage === theirLanguage) {
      errors.push('Please select different languages');
    }
    
    return errors;
  };

  const validationErrors = getValidationErrors();

  // Real location detection using browser Geolocation API
  const handleDetectLocation = () => {
    setDetectingLocation(true);
    setLocationError('');
    
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      setDetectingLocation(false);
      // Fallback to Jaipur
      setLocation('Jaipur Mandi, Rajasthan');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Use reverse geocoding to get location name
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          
          // Extract city and state
          const city = data.address.city || data.address.town || data.address.village || 'Unknown';
          const state = data.address.state || '';
          
          // Set location with mandi
          setLocation(`${city} Mandi${state ? ', ' + state : ''}`);
        } catch (error) {
          console.error('Geocoding error:', error);
          // Fallback to coordinates
          setLocation(`Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        }
        
        setDetectingLocation(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setDetectingLocation(false);
        
        // Fallback to Jaipur, Rajasthan (your location)
        setLocation('Jaipur Mandi, Rajasthan');
        
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError('Location permission denied. Using default: Jaipur, Rajasthan');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationError('Location unavailable. Using default: Jaipur, Rajasthan');
        } else {
          setLocationError('Location timeout. Using default: Jaipur, Rajasthan');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🇮🇳 Samanvay - Multilingual Mandi
          </h1>
          <p className="text-lg text-gray-600">
            Bridge linguistic barriers in agricultural markets
          </p>
        </div>

        {/* Market Rates Ticker */}
        <div className="mb-8 bg-white rounded-xl shadow-md p-6">
          <MarketRateTicker />
        </div>

        {/* Configuration Form */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-8">
          {/* Role Selection */}
          <RoleToggle selectedRole={selectedRole} onRoleChange={setSelectedRole} />

          <div className="border-t border-gray-200"></div>

          {/* Product Selection */}
          <ProductGrid selectedProduct={selectedProduct} onProductSelect={setSelectedProduct} />

          <div className="border-t border-gray-200"></div>

          {/* Quantity Input */}
          <QuantityInput quantity={quantity} onQuantityChange={setQuantity} />

          <div className="border-t border-gray-200"></div>

          {/* Language Selection */}
          <LanguageSelector
            myLanguage={myLanguage}
            theirLanguage={theirLanguage}
            onMyLanguageChange={setMyLanguage}
            onTheirLanguageChange={setTheirLanguage}
          />

          <div className="border-t border-gray-200"></div>

          {/* Payment Method Selection */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">💳 Payment Method</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`
                  p-4 rounded-lg border-2 transition-all duration-200 flex flex-col items-center gap-2
                  ${
                    paymentMethod === 'cash'
                      ? 'border-green-500 bg-green-50 shadow-md'
                      : 'border-gray-300 bg-white hover:border-green-300'
                  }
                `}
              >
                <span className="text-3xl">💵</span>
                <span className="font-semibold text-gray-800">Cash</span>
                {paymentMethod === 'cash' && <span className="text-xs text-green-600">✓ Selected</span>}
              </button>
              
              <button
                onClick={() => setPaymentMethod('upi')}
                className={`
                  p-4 rounded-lg border-2 transition-all duration-200 flex flex-col items-center gap-2
                  ${
                    paymentMethod === 'upi'
                      ? 'border-green-500 bg-green-50 shadow-md'
                      : 'border-gray-300 bg-white hover:border-green-300'
                  }
                `}
              >
                <span className="text-3xl">📱</span>
                <span className="font-semibold text-gray-800">UPI</span>
                {paymentMethod === 'upi' && <span className="text-xs text-green-600">✓ Selected</span>}
              </button>
              
              <button
                onClick={() => setPaymentMethod('card')}
                className={`
                  p-4 rounded-lg border-2 transition-all duration-200 flex flex-col items-center gap-2
                  ${
                    paymentMethod === 'card'
                      ? 'border-green-500 bg-green-50 shadow-md'
                      : 'border-gray-300 bg-white hover:border-green-300'
                  }
                `}
              >
                <span className="text-3xl">💳</span>
                <span className="font-semibold text-gray-800">Card</span>
                {paymentMethod === 'card' && <span className="text-xs text-green-600">✓ Selected</span>}
              </button>
            </div>
          </div>

          <div className="border-t border-gray-200"></div>

          {/* Location Auto-Detect */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">📍 Location</h3>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <button
                onClick={handleDetectLocation}
                disabled={detectingLocation}
                className={`
                  px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center gap-2
                  ${
                    detectingLocation
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md hover:shadow-lg hover:scale-105'
                  }
                `}
              >
                {detectingLocation ? (
                  <>
                    <span className="animate-spin">🔄</span>
                    Detecting...
                  </>
                ) : (
                  <>
                    📍 Detect My Location
                  </>
                )}
              </button>
              
              {location && (
                <div className="flex-1 bg-green-50 border border-green-300 rounded-lg px-4 py-3">
                  <p className="text-green-800 font-medium">
                    ✅ {location}
                  </p>
                </div>
              )}
              
              {locationError && (
                <div className="flex-1 bg-yellow-50 border border-yellow-300 rounded-lg px-4 py-3">
                  <p className="text-yellow-800 text-sm">
                    ⚠️ {locationError}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4" role="alert">
              <p className="font-semibold text-yellow-800 mb-2">Please complete the following:</p>
              <ul className="list-disc list-inside space-y-1">
                {validationErrors.map((error, index) => (
                  <li key={index} className="text-yellow-700 text-sm">
                    {error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button
              onClick={handleStartNegotiation}
              disabled={!isConfigValid}
              className={`
                px-8 py-4 rounded-lg font-bold text-lg transition-all duration-200
                ${
                  isConfigValid
                    ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg hover:shadow-xl hover:scale-105 cursor-pointer'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }
              `}
              aria-label="Start negotiation session"
            >
              💬 Start Negotiation
            </button>
            
            <button
              onClick={() => {
                if (isConfigValid && selectedProduct) {
                  const paymentMethodText = paymentMethod === 'cash' ? '💵 Cash' : 
                                           paymentMethod === 'upi' ? '📱 UPI' : 
                                           '💳 Card';
                  alert(
                    `✅ Purchase Confirmed!\n\n` +
                    `📦 Product: ${selectedProduct}\n` +
                    `⚖️ Quantity: ${quantity} Kg\n` +
                    `👤 Role: ${selectedRole}\n` +
                    `💳 Payment: ${paymentMethodText}\n` +
                    `📍 Location: ${location || 'Not detected'}\n\n` +
                    `Thank you for your order!`
                  );
                }
              }}
              disabled={!isConfigValid}
              className={`
                px-8 py-4 rounded-lg font-bold text-lg transition-all duration-200
                ${
                  isConfigValid
                    ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg hover:shadow-xl hover:scale-105 cursor-pointer'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }
              `}
              aria-label="Buy now without negotiation"
            >
              🛒 Buy Now
            </button>
          </div>
        </div>

        {/* Session Info Display */}
        {isConfigValid && selectedProduct && (
          <div className="mt-6 bg-green-50 border border-green-300 rounded-lg p-4">
            <p className="text-green-800 text-center">
              ✅ Ready to negotiate: <strong>{quantity} Kg of {selectedProduct}</strong> as a{' '}
              <strong>{selectedRole}</strong> ({myLanguage.toUpperCase()} ↔️{' '}
              {theirLanguage.toUpperCase()})
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
