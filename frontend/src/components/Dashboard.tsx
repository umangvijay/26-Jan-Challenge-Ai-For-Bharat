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
                  alert(`✅ Purchase Confirmed!\n\nProduct: ${selectedProduct}\nQuantity: ${quantity} Kg\nRole: ${selectedRole}\n\nThank you for your order!`);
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
