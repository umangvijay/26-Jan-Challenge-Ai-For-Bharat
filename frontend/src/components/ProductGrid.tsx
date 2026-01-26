import React from 'react';
import { motion } from 'framer-motion';
import { Apple, Wheat, Carrot } from 'lucide-react';
import { Product } from '../types';

interface ProductGridProps {
  selectedProduct: Product | null;
  onProductSelect: (product: Product) => void;
}

// Product configuration with icons
const PRODUCTS: Array<{ name: Product; icon: React.ReactNode; emoji: string }> = [
  { name: 'Onion', icon: <Apple className="w-8 h-8" />, emoji: '🧅' },
  { name: 'Potato', icon: <Carrot className="w-8 h-8" />, emoji: '🥔' },
  { name: 'Wheat', icon: <Wheat className="w-8 h-8" />, emoji: '🌾' },
  { name: 'Rice', icon: <Wheat className="w-8 h-8" />, emoji: '🌾' },
  { name: 'Tomato', icon: <Apple className="w-8 h-8" />, emoji: '🍅' },
];

/**
 * ProductGrid Component
 * 
 * Displays 5 product cards with Lucide icons
 * Implements selection state with visual feedback
 * Applies scale and color transitions on selection
 * Uses Framer Motion for animations
 * 
 * Requirements: 2.1, 2.2, 16.4
 */
export const ProductGrid: React.FC<ProductGridProps> = ({ selectedProduct, onProductSelect }) => {
  return (
    <div className="flex flex-col items-center gap-3">
      <h2 className="text-lg font-semibold text-gray-700">Select Product</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {PRODUCTS.map((product) => {
          const isSelected = selectedProduct === product.name;
          
          return (
            <motion.button
              key={product.name}
              onClick={() => onProductSelect(product.name)}
              className={`
                flex flex-col items-center justify-center
                p-4 rounded-lg border-2 transition-all duration-200
                min-w-[120px] min-h-[120px]
                ${
                  isSelected
                    ? 'border-orange-500 bg-orange-50 shadow-lg'
                    : 'border-gray-300 bg-white hover:border-orange-300 hover:shadow-md'
                }
              `}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              animate={{
                scale: isSelected ? 1.05 : 1,
                borderColor: isSelected ? '#f97316' : '#d1d5db',
              }}
              transition={{ duration: 0.2 }}
              aria-pressed={isSelected}
              aria-label={`Select ${product.name}`}
            >
              <div className={`text-4xl mb-2 ${isSelected ? 'scale-110' : ''} transition-transform`}>
                {product.emoji}
              </div>
              <span className={`font-medium ${isSelected ? 'text-orange-600' : 'text-gray-700'}`}>
                {product.name}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
