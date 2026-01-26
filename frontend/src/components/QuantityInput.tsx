import React from 'react';

interface QuantityInputProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  error?: string;
}

/**
 * QuantityInput Component
 * 
 * Numeric input with validation
 * Displays "Kg" suffix
 * Validates positive numbers only
 * Shows error message for invalid input
 * 
 * Requirements: 2.3, 2.4, 2.5
 */
export const QuantityInput: React.FC<QuantityInputProps> = ({ 
  quantity, 
  onQuantityChange, 
  error 
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    // Allow empty string for clearing
    if (value === '') {
      onQuantityChange(0);
      return;
    }
    
    // Parse as number
    const numValue = parseFloat(value);
    
    // Only update if it's a valid number
    if (!isNaN(numValue)) {
      onQuantityChange(numValue);
    }
  };

  const isInvalid = quantity <= 0 || error;

  return (
    <div className="flex flex-col items-center gap-2">
      <label htmlFor="quantity-input" className="text-lg font-semibold text-gray-700">
        Quantity
      </label>
      <div className="flex items-center gap-2">
        <input
          id="quantity-input"
          type="number"
          value={quantity || ''}
          onChange={handleChange}
          min="0.01"
          step="0.01"
          className={`
            w-32 px-4 py-2 text-center text-lg font-medium rounded-lg border-2
            transition-colors duration-200
            ${
              isInvalid
                ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                : 'border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200'
            }
            outline-none
          `}
          placeholder="0"
          aria-label="Enter quantity in kilograms"
          aria-invalid={isInvalid ? 'true' : 'false'}
          aria-describedby={error ? 'quantity-error' : undefined}
        />
        <span className="text-lg font-medium text-gray-600">Kg</span>
      </div>
      {error && (
        <p id="quantity-error" className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      {!error && quantity <= 0 && (
        <p className="text-sm text-red-600" role="alert">
          Please enter a positive quantity
        </p>
      )}
    </div>
  );
};
