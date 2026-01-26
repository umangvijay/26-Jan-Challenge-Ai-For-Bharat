/**
 * Unit tests for SmartReplyBar component
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SmartReplyBar } from './SmartReplyBar';

describe('SmartReplyBar Component', () => {
  const mockOnReplyClick = vi.fn();

  beforeEach(() => {
    mockOnReplyClick.mockClear();
  });

  describe('Rendering', () => {
    it('should render all three smart reply buttons', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      expect(screen.getByText('Isse kam nahi hoga')).toBeInTheDocument();
      expect(screen.getByText('Deal Pakki!')).toBeInTheDocument();
      expect(screen.getByText('Thoda aur badhao')).toBeInTheDocument();
    });

    it('should render buttons with correct ARIA labels', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      expect(screen.getByLabelText('Send quick reply: Isse kam nahi hoga')).toBeInTheDocument();
      expect(screen.getByLabelText('Send quick reply: Deal Pakki!')).toBeInTheDocument();
      expect(screen.getByLabelText('Send quick reply: Thoda aur badhao')).toBeInTheDocument();
    });

    it('should render with group role for accessibility', () => {
      const { container } = render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const group = container.querySelector('[role="group"]');
      expect(group).toBeInTheDocument();
      expect(group).toHaveAttribute('aria-label', 'Smart reply suggestions');
    });
  });

  describe('Interaction', () => {
    it('should call onReplyClick with correct text when first button is clicked', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const button = screen.getByText('Isse kam nahi hoga');
      fireEvent.click(button);
      
      expect(mockOnReplyClick).toHaveBeenCalledTimes(1);
      expect(mockOnReplyClick).toHaveBeenCalledWith('Isse kam nahi hoga');
    });

    it('should call onReplyClick with correct text when second button is clicked', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const button = screen.getByText('Deal Pakki!');
      fireEvent.click(button);
      
      expect(mockOnReplyClick).toHaveBeenCalledTimes(1);
      expect(mockOnReplyClick).toHaveBeenCalledWith('Deal Pakki!');
    });

    it('should call onReplyClick with correct text when third button is clicked', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const button = screen.getByText('Thoda aur badhao');
      fireEvent.click(button);
      
      expect(mockOnReplyClick).toHaveBeenCalledTimes(1);
      expect(mockOnReplyClick).toHaveBeenCalledWith('Thoda aur badhao');
    });

    it('should trigger immediate send without additional confirmation', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const button = screen.getByText('Deal Pakki!');
      fireEvent.click(button);
      
      // Should be called immediately, no confirmation dialog
      expect(mockOnReplyClick).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple clicks on different buttons', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      fireEvent.click(screen.getByText('Isse kam nahi hoga'));
      fireEvent.click(screen.getByText('Deal Pakki!'));
      fireEvent.click(screen.getByText('Thoda aur badhao'));
      
      expect(mockOnReplyClick).toHaveBeenCalledTimes(3);
      expect(mockOnReplyClick).toHaveBeenNthCalledWith(1, 'Isse kam nahi hoga');
      expect(mockOnReplyClick).toHaveBeenNthCalledWith(2, 'Deal Pakki!');
      expect(mockOnReplyClick).toHaveBeenNthCalledWith(3, 'Thoda aur badhao');
    });
  });

  describe('Disabled State', () => {
    it('should disable all buttons when disabled prop is true', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={true} />);
      
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toBeDisabled();
      });
    });

    it('should not call onReplyClick when disabled button is clicked', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={true} />);
      
      const button = screen.getByText('Deal Pakki!');
      fireEvent.click(button);
      
      expect(mockOnReplyClick).not.toHaveBeenCalled();
    });

    it('should apply disabled styling when disabled', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={true} />);
      
      const button = screen.getByText('Deal Pakki!');
      expect(button).toHaveClass('bg-gray-300');
      expect(button).toHaveClass('text-gray-500');
      expect(button).toHaveClass('cursor-not-allowed');
    });

    it('should apply active styling when not disabled', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={false} />);
      
      const button = screen.getByText('Deal Pakki!');
      expect(button).toHaveClass('from-orange-500');
      expect(button).toHaveClass('to-orange-600');
      expect(button).toHaveClass('text-white');
    });
  });

  describe('Styling', () => {
    it('should style buttons as chips with rounded-full class', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveClass('rounded-full');
      });
    });

    it('should apply Republic Day theme colors (saffron gradient)', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const button = screen.getByText('Deal Pakki!');
      expect(button).toHaveClass('from-orange-500');
      expect(button).toHaveClass('to-orange-600');
    });

    it('should have transition effects', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveClass('transition-all');
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle rapid successive clicks', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const button = screen.getByText('Deal Pakki!');
      
      // Rapid clicks
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      
      expect(mockOnReplyClick).toHaveBeenCalledTimes(3);
    });

    it('should maintain button order consistently', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const buttons = screen.getAllByRole('button');
      expect(buttons[0]).toHaveTextContent('Isse kam nahi hoga');
      expect(buttons[1]).toHaveTextContent('Deal Pakki!');
      expect(buttons[2]).toHaveTextContent('Thoda aur badhao');
    });

    it('should handle keyboard navigation', () => {
      render(<SmartReplyBar onReplyClick={mockOnReplyClick} />);
      
      const firstButton = screen.getByText('Isse kam nahi hoga');
      firstButton.focus();
      
      // Press Enter
      fireEvent.keyDown(firstButton, { key: 'Enter', code: 'Enter' });
      
      expect(mockOnReplyClick).toHaveBeenCalledWith('Isse kam nahi hoga');
    });
  });
});
