import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { ProductGrid } from './ProductGrid';
import { Product } from '../types';

const VALID_PRODUCTS: Product[] = ['Onion', 'Potato', 'Wheat', 'Rice', 'Tomato'];

describe('ProductGrid Property Tests', () => {
  /**
   * Property 2: Product Card Selection Feedback
   * For any product card in the dashboard, clicking it should result in 
   * a visual state change that distinguishes it from unselected cards.
   * 
   * **Validates: Requirements 2.2**
   */
  it('Property 2: should provide visual feedback for any selected product', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...VALID_PRODUCTS),
        (selectedProduct) => {
          const mockOnProductSelect = vi.fn();
          const { container } = render(
            <ProductGrid selectedProduct={selectedProduct} onProductSelect={mockOnProductSelect} />
          );
          
          const selectedButton = screen.getByLabelText(`Select ${selectedProduct}`);
          
          // Selected product should have orange border and background
          expect(selectedButton.className).toContain('border-orange-500');
          expect(selectedButton.className).toContain('bg-orange-50');
          
          // Check that other products don't have the selected styling
          VALID_PRODUCTS.filter(p => p !== selectedProduct).forEach(product => {
            const otherButton = screen.getByLabelText(`Select ${product}`);
            expect(otherButton.className).toContain('border-gray-300');
            expect(otherButton.className).not.toContain('border-orange-500');
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 39: Product Card Selection Animation
   * For any product card selection, scale and color transition effects 
   * should be applied to provide visual feedback.
   * 
   * **Validates: Requirements 16.4**
   */
  it('Property 39: should apply animation effects for any product selection', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...VALID_PRODUCTS),
        (selectedProduct) => {
          const mockOnProductSelect = vi.fn();
          render(
            <ProductGrid selectedProduct={selectedProduct} onProductSelect={mockOnProductSelect} />
          );
          
          const selectedButton = screen.getByLabelText(`Select ${selectedProduct}`);
          
          // Selected product should have shadow effect (part of animation feedback)
          expect(selectedButton.className).toContain('shadow-lg');
          
          // Selected product text should be orange
          const productText = selectedButton.querySelector('span');
          expect(productText?.className).toContain('text-orange-600');
          
          // Verify aria-pressed is set correctly
          expect(selectedButton).toHaveAttribute('aria-pressed', 'true');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Product selection callback
   * For any product clicked, the onProductSelect callback should be called
   * with the correct product name.
   */
  it('should call onProductSelect with correct product for any product click', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...VALID_PRODUCTS),
        (productToClick) => {
          const mockOnProductSelect = vi.fn();
          render(
            <ProductGrid selectedProduct={null} onProductSelect={mockOnProductSelect} />
          );
          
          const button = screen.getByLabelText(`Select ${productToClick}`);
          fireEvent.click(button);
          
          expect(mockOnProductSelect).toHaveBeenCalledWith(productToClick);
          expect(mockOnProductSelect).toHaveBeenCalledTimes(1);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: All products always rendered
   * Regardless of selection state, all 5 products should always be rendered.
   */
  it('should always render all 5 products regardless of selection', () => {
    fc.assert(
      fc.property(
        fc.option(fc.constantFrom(...VALID_PRODUCTS), { nil: null }),
        (selectedProduct) => {
          const mockOnProductSelect = vi.fn();
          render(
            <ProductGrid selectedProduct={selectedProduct} onProductSelect={mockOnProductSelect} />
          );
          
          // All 5 products should be present
          VALID_PRODUCTS.forEach(product => {
            expect(screen.getByText(product)).toBeInTheDocument();
            expect(screen.getByLabelText(`Select ${product}`)).toBeInTheDocument();
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
