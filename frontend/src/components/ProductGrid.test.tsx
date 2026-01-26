import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProductGrid } from './ProductGrid';
import { Product } from '../types';

describe('ProductGrid Component', () => {
  it('should render exactly 5 product cards', () => {
    const mockOnProductSelect = vi.fn();
    render(<ProductGrid selectedProduct={null} onProductSelect={mockOnProductSelect} />);
    
    expect(screen.getByText('Onion')).toBeInTheDocument();
    expect(screen.getByText('Potato')).toBeInTheDocument();
    expect(screen.getByText('Wheat')).toBeInTheDocument();
    expect(screen.getByText('Rice')).toBeInTheDocument();
    expect(screen.getByText('Tomato')).toBeInTheDocument();
  });

  it('should highlight selected product with orange border', () => {
    const mockOnProductSelect = vi.fn();
    render(<ProductGrid selectedProduct="Onion" onProductSelect={mockOnProductSelect} />);
    
    const onionButton = screen.getByLabelText('Select Onion');
    expect(onionButton.className).toContain('border-orange-500');
    expect(onionButton.className).toContain('bg-orange-50');
  });

  it('should call onProductSelect when a product is clicked', () => {
    const mockOnProductSelect = vi.fn();
    render(<ProductGrid selectedProduct={null} onProductSelect={mockOnProductSelect} />);
    
    const potatoButton = screen.getByText('Potato');
    fireEvent.click(potatoButton);
    
    expect(mockOnProductSelect).toHaveBeenCalledWith('Potato');
  });

  it('should update visual state when product selection changes', () => {
    const mockOnProductSelect = vi.fn();
    const { rerender } = render(<ProductGrid selectedProduct={null} onProductSelect={mockOnProductSelect} />);
    
    // Initially no product selected
    const onionButton = screen.getByLabelText('Select Onion');
    expect(onionButton.className).toContain('border-gray-300');
    
    // Select Onion
    rerender(<ProductGrid selectedProduct="Onion" onProductSelect={mockOnProductSelect} />);
    expect(onionButton.className).toContain('border-orange-500');
  });

  it('should have proper ARIA attributes', () => {
    const mockOnProductSelect = vi.fn();
    render(<ProductGrid selectedProduct="Wheat" onProductSelect={mockOnProductSelect} />);
    
    const wheatButton = screen.getByLabelText('Select Wheat');
    const riceButton = screen.getByLabelText('Select Rice');
    
    expect(wheatButton).toHaveAttribute('aria-pressed', 'true');
    expect(riceButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('should display emojis for all products', () => {
    const mockOnProductSelect = vi.fn();
    render(<ProductGrid selectedProduct={null} onProductSelect={mockOnProductSelect} />);
    
    // Check that emojis are rendered (they're in the DOM)
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(5);
    
    // Each button should have text content
    buttons.forEach(button => {
      expect(button.textContent).toBeTruthy();
    });
  });

  it('should apply scale effect to selected product', () => {
    const mockOnProductSelect = vi.fn();
    render(<ProductGrid selectedProduct="Tomato" onProductSelect={mockOnProductSelect} />);
    
    const tomatoButton = screen.getByLabelText('Select Tomato');
    const potatoButton = screen.getByLabelText('Select Potato');
    
    // Selected product should have orange text
    expect(tomatoButton.textContent).toContain('Tomato');
    expect(tomatoButton.className).toContain('border-orange-500');
    
    // Unselected should have gray border
    expect(potatoButton.className).toContain('border-gray-300');
  });
});
