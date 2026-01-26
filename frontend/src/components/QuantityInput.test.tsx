import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QuantityInput } from './QuantityInput';

describe('QuantityInput Component', () => {
  it('should render input field with Kg suffix', () => {
    const mockOnQuantityChange = vi.fn();
    render(<QuantityInput quantity={10} onQuantityChange={mockOnQuantityChange} />);
    
    expect(screen.getByLabelText(/Enter quantity in kilograms/i)).toBeInTheDocument();
    expect(screen.getByText('Kg')).toBeInTheDocument();
  });

  it('should display the current quantity value', () => {
    const mockOnQuantityChange = vi.fn();
    render(<QuantityInput quantity={25.5} onQuantityChange={mockOnQuantityChange} />);
    
    const input = screen.getByLabelText(/Enter quantity in kilograms/i) as HTMLInputElement;
    expect(input.value).toBe('25.5');
  });

  it('should call onQuantityChange when value changes', () => {
    const mockOnQuantityChange = vi.fn();
    render(<QuantityInput quantity={0} onQuantityChange={mockOnQuantityChange} />);
    
    const input = screen.getByLabelText(/Enter quantity in kilograms/i);
    fireEvent.change(input, { target: { value: '15' } });
    
    expect(mockOnQuantityChange).toHaveBeenCalledWith(15);
  });

  it('should show error message for zero or negative quantity', () => {
    const mockOnQuantityChange = vi.fn();
    render(<QuantityInput quantity={0} onQuantityChange={mockOnQuantityChange} />);
    
    expect(screen.getByText(/Please enter a positive quantity/i)).toBeInTheDocument();
  });

  it('should display custom error message when provided', () => {
    const mockOnQuantityChange = vi.fn();
    render(<QuantityInput quantity={5} onQuantityChange={mockOnQuantityChange} error="Custom error" />);
    
    expect(screen.getByText('Custom error')).toBeInTheDocument();
  });

  it('should apply red border for invalid quantity', () => {
    const mockOnQuantityChange = vi.fn();
    render(<QuantityInput quantity={0} onQuantityChange={mockOnQuantityChange} />);
    
    const input = screen.getByLabelText(/Enter quantity in kilograms/i);
    expect(input.className).toContain('border-red-500');
  });

  it('should apply normal border for valid quantity', () => {
    const mockOnQuantityChange = vi.fn();
    render(<QuantityInput quantity={10} onQuantityChange={mockOnQuantityChange} />);
    
    const input = screen.getByLabelText(/Enter quantity in kilograms/i);
    expect(input.className).toContain('border-gray-300');
  });

  it('should handle decimal values', () => {
    const mockOnQuantityChange = vi.fn();
    render(<QuantityInput quantity={0} onQuantityChange={mockOnQuantityChange} />);
    
    const input = screen.getByLabelText(/Enter quantity in kilograms/i);
    fireEvent.change(input, { target: { value: '12.75' } });
    
    expect(mockOnQuantityChange).toHaveBeenCalledWith(12.75);
  });

  it('should handle empty input', () => {
    const mockOnQuantityChange = vi.fn();
    render(<QuantityInput quantity={10} onQuantityChange={mockOnQuantityChange} />);
    
    const input = screen.getByLabelText(/Enter quantity in kilograms/i);
    fireEvent.change(input, { target: { value: '' } });
    
    expect(mockOnQuantityChange).toHaveBeenCalledWith(0);
  });

  it('should have proper ARIA attributes', () => {
    const mockOnQuantityChange = vi.fn();
    render(<QuantityInput quantity={0} onQuantityChange={mockOnQuantityChange} />);
    
    const input = screen.getByLabelText(/Enter quantity in kilograms/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('type', 'number');
  });
});
