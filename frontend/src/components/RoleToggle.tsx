import React from 'react';
import { Role } from '../types';

interface RoleToggleProps {
  selectedRole: Role;
  onRoleChange: (role: Role) => void;
}

/**
 * RoleToggle Component
 * 
 * Binary toggle for selecting user role (Farmer/Trader)
 * Styled with saffron gradient for selected state
 * 
 * Requirements: 1.1, 1.2, 1.3, 1.4
 */
export const RoleToggle: React.FC<RoleToggleProps> = ({ selectedRole, onRoleChange }) => {
  return (
    <div className="flex flex-col items-center gap-3">
      <h2 className="text-lg font-semibold text-gray-700">Select Your Role</h2>
      <div className="flex gap-4">
        <button
          onClick={() => onRoleChange('farmer')}
          className={`
            px-6 py-3 rounded-lg font-medium transition-all duration-200
            ${
              selectedRole === 'farmer'
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg scale-105'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }
          `}
          aria-pressed={selectedRole === 'farmer'}
          aria-label="Select Farmer role"
        >
          🌾 Farmer (Seller)
        </button>
        <button
          onClick={() => onRoleChange('trader')}
          className={`
            px-6 py-3 rounded-lg font-medium transition-all duration-200
            ${
              selectedRole === 'trader'
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg scale-105'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }
          `}
          aria-pressed={selectedRole === 'trader'}
          aria-label="Select Trader role"
        >
          💼 Trader (Buyer)
        </button>
      </div>
    </div>
  );
};
