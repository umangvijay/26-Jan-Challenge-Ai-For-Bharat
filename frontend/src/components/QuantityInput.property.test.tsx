import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import * as fc from 'fast-check';
import { QuantityInput } from './QuantityInput';

describe('QuantityInput Property Tests', () => {
  /**
   * Property 3: Quantity Display Formatting
   * For any numeric quantity value entered, the displayed text should 
   * include the value followed by the "Kg" suffix.
   * 
   * **Validates: Requirements 2.4**
   */
  it('Property 3: should always display Kg suffix for any quantity', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0.01, max: 10000, noNaN: true }),
        (quantity) => {
          const mockOnQuantityChange = vi.fn();
          render(<QuantityInput quantity={quantity} onQuantityChange={mockOnQuantityChange} />);
          
          // Kg suffix should always be present
          expect(screen.getByText('Kg')).toBeInTheDocument();
          
          // Input should display the quantity value
          const input = screen.getByLabelText(/Enter quantity in kilograms/i) as HTMLInputElement;
          expect(parseFloat(input.value)).toBeCloseTo(quantity, 2);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 4: Positive Quantity Validation
   * For any quantity input, if the value is less than or equal to zero, 
   * the system should prevent navigation to the negotiation room and 
   * display a validation error.
   * 
   * **Validates: Requirements 2.5**
   */
  it('Property 4: should show error for any non-positive quantity', () => {
    fc.assert(
      fc.property(
        fc.float({ max: 0, noNaN: true }),
        (quantity) => {
          const mockOnQuantityChange = vi.fn();
          render(<QuantityInput quantity={quantity} onQuantityChange={mockOnQuantityChange} />);
          
          // Error message should be displayed
          expect(screen.getByText(/Please enter a positive quantity/i)).toBeInTheDocument();
          
          // Input should have error styling
          const input = screen.getByLabelText(/Enter quantity in kilograms/i);
          expect(input.className).toContain('border-red-500');
          expect(input).toHaveAttribute('aria-invalid', 'true');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Valid positive quantities should not show errors
   */
  it('should not show error for any positive quantity', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0.01, max: 10000, noNaN: true }),
        (quantity) => {
          const mockOnQuantityChange = vi.fn();
          render(<QuantityInput quantity={quantity} onQuantityChange={mockOnQuantityChange} />);
          
          // No error message should be displayed
          expect(screen.queryByText(/Please enter a positive quantity/i)).not.toBeInTheDocument();
          
          // Input should have normal styling
          const input = screen.getByLabelText(/Enter quantity in kilograms/i);
          expect(input.className).toContain('border-gray-300');
          expect(input).toHaveAttribute('aria-invalid', 'false');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Custom error messages should be displayed
   */
  it('should display custom error for any error prop provided', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0.01, max: 10000, noNaN: true }),
        fc.string({ minLength: 1, maxLength: 100 }),
        (quantity, errorMessage) => {
          const mockOnQuantityChange = vi.fn();
          render(
            <QuantityInput 
              quantity={quantity} 
              onQuantityChange={mockOnQuantityChange} 
              error={errorMessage}
            />
          );
          
          // Custom error should be displayed
          expect(screen.getByText(errorMessage)).toBeInTheDocument();
          
          // Input should have error styling
          const input = screen.getByLabelText(/Enter quantity in kilograms/i);
          expect(input.className).toContain('border-red-500');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Input should always be accessible
   */
  it('should have proper accessibility attributes for any state', () => {
    fc.assert(
      fc.property(
        fc.float({ min: -100, max: 10000, noNaN: true }),
        fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: undefined }),
        (quantity, error) => {
          const mockOnQuantityChange = vi.fn();
          render(
            <QuantityInput 
              quantity={quantity} 
              onQuantityChange={mockOnQuantityChange} 
              error={error}
            />
          );
          
          const input = screen.getByLabelText(/Enter quantity in kilograms/i);
          
          // Should always have type number
          expect(input).toHaveAttribute('type', 'number');
          
          // Should always have aria-label
          expect(input).toHaveAttribute('aria-label');
          
          // Should have aria-invalid based on validity
          const isInvalid = quantity <= 0 || error !== undefined;
          expect(input).toHaveAttribute('aria-invalid', isInvalid ? 'true' : 'false');
        }
      ),
      { numRuns: 100 }
    );
  });
});
