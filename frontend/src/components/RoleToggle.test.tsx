import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RoleToggle } from './RoleToggle';
import { Role } from '../types';

describe('RoleToggle Component', () => {
  it('should render both role options', () => {
    const mockOnRoleChange = vi.fn();
    render(<RoleToggle selectedRole="farmer" onRoleChange={mockOnRoleChange} />);
    
    expect(screen.getByText(/Farmer \(Seller\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Trader \(Buyer\)/i)).toBeInTheDocument();
  });

  it('should highlight the selected role with saffron gradient', () => {
    const mockOnRoleChange = vi.fn();
    render(<RoleToggle selectedRole="farmer" onRoleChange={mockOnRoleChange} />);
    
    const farmerButton = screen.getByText(/Farmer \(Seller\)/i);
    expect(farmerButton.className).toContain('from-orange-500');
    expect(farmerButton.className).toContain('to-orange-600');
  });

  it('should call onRoleChange when a role is clicked', () => {
    const mockOnRoleChange = vi.fn();
    render(<RoleToggle selectedRole="farmer" onRoleChange={mockOnRoleChange} />);
    
    const traderButton = screen.getByText(/Trader \(Buyer\)/i);
    fireEvent.click(traderButton);
    
    expect(mockOnRoleChange).toHaveBeenCalledWith('trader');
  });

  it('should update visual state when role changes', () => {
    const mockOnRoleChange = vi.fn();
    const { rerender } = render(<RoleToggle selectedRole="farmer" onRoleChange={mockOnRoleChange} />);
    
    const farmerButton = screen.getByText(/Farmer \(Seller\)/i);
    const traderButton = screen.getByText(/Trader \(Buyer\)/i);
    
    // Initially farmer is selected
    expect(farmerButton.className).toContain('from-orange-500');
    expect(traderButton.className).toContain('bg-gray-100');
    
    // Change to trader
    rerender(<RoleToggle selectedRole="trader" onRoleChange={mockOnRoleChange} />);
    
    // Now trader should be selected
    expect(traderButton.className).toContain('from-orange-500');
    expect(farmerButton.className).toContain('bg-gray-100');
  });

  it('should have proper ARIA attributes', () => {
    const mockOnRoleChange = vi.fn();
    render(<RoleToggle selectedRole="farmer" onRoleChange={mockOnRoleChange} />);
    
    const farmerButton = screen.getByLabelText('Select Farmer role');
    const traderButton = screen.getByLabelText('Select Trader role');
    
    expect(farmerButton).toHaveAttribute('aria-pressed', 'true');
    expect(traderButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('should apply scale effect to selected role', () => {
    const mockOnRoleChange = vi.fn();
    render(<RoleToggle selectedRole="farmer" onRoleChange={mockOnRoleChange} />);
    
    const farmerButton = screen.getByText(/Farmer \(Seller\)/i);
    expect(farmerButton.className).toContain('scale-105');
  });
});
