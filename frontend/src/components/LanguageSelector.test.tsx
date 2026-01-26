import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LanguageSelector } from './LanguageSelector';
import { Language } from '../types';

describe('LanguageSelector Component', () => {
  it('should render both language dropdowns', () => {
    const mockOnMyLanguageChange = vi.fn();
    const mockOnTheirLanguageChange = vi.fn();
    
    render(
      <LanguageSelector
        myLanguage="en"
        theirLanguage="hi"
        onMyLanguageChange={mockOnMyLanguageChange}
        onTheirLanguageChange={mockOnTheirLanguageChange}
      />
    );
    
    expect(screen.getByLabelText('Select your language')).toBeInTheDocument();
    expect(screen.getByLabelText('Select their language')).toBeInTheDocument();
  });

  it('should display all 5 language options in each dropdown', () => {
    const mockOnMyLanguageChange = vi.fn();
    const mockOnTheirLanguageChange = vi.fn();
    
    render(
      <LanguageSelector
        myLanguage="en"
        theirLanguage="hi"
        onMyLanguageChange={mockOnMyLanguageChange}
        onTheirLanguageChange={mockOnTheirLanguageChange}
      />
    );
    
    const myLanguageSelect = screen.getByLabelText('Select your language');
    const options = myLanguageSelect.querySelectorAll('option');
    
    expect(options).toHaveLength(5);
    expect(screen.getAllByText('Hindi')).toHaveLength(2); // One in each dropdown
    expect(screen.getAllByText('English')).toHaveLength(2);
    expect(screen.getAllByText('Tamil')).toHaveLength(2);
    expect(screen.getAllByText('Marathi')).toHaveLength(2);
    expect(screen.getAllByText('Bengali')).toHaveLength(2);
  });

  it('should call onMyLanguageChange when my language is changed', () => {
    const mockOnMyLanguageChange = vi.fn();
    const mockOnTheirLanguageChange = vi.fn();
    
    render(
      <LanguageSelector
        myLanguage="en"
        theirLanguage="hi"
        onMyLanguageChange={mockOnMyLanguageChange}
        onTheirLanguageChange={mockOnTheirLanguageChange}
      />
    );
    
    const myLanguageSelect = screen.getByLabelText('Select your language');
    fireEvent.change(myLanguageSelect, { target: { value: 'ta' } });
    
    expect(mockOnMyLanguageChange).toHaveBeenCalledWith('ta');
  });

  it('should call onTheirLanguageChange when their language is changed', () => {
    const mockOnMyLanguageChange = vi.fn();
    const mockOnTheirLanguageChange = vi.fn();
    
    render(
      <LanguageSelector
        myLanguage="en"
        theirLanguage="hi"
        onMyLanguageChange={mockOnMyLanguageChange}
        onTheirLanguageChange={mockOnTheirLanguageChange}
      />
    );
    
    const theirLanguageSelect = screen.getByLabelText('Select their language');
    fireEvent.change(theirLanguageSelect, { target: { value: 'mr' } });
    
    expect(mockOnTheirLanguageChange).toHaveBeenCalledWith('mr');
  });

  it('should show error when same language is selected for both', () => {
    const mockOnMyLanguageChange = vi.fn();
    const mockOnTheirLanguageChange = vi.fn();
    
    render(
      <LanguageSelector
        myLanguage="en"
        theirLanguage="en"
        onMyLanguageChange={mockOnMyLanguageChange}
        onTheirLanguageChange={mockOnTheirLanguageChange}
      />
    );
    
    expect(screen.getByText(/Please select different languages for translation/i)).toBeInTheDocument();
  });

  it('should not show error when different languages are selected', () => {
    const mockOnMyLanguageChange = vi.fn();
    const mockOnTheirLanguageChange = vi.fn();
    
    render(
      <LanguageSelector
        myLanguage="en"
        theirLanguage="hi"
        onMyLanguageChange={mockOnMyLanguageChange}
        onTheirLanguageChange={mockOnTheirLanguageChange}
      />
    );
    
    expect(screen.queryByText(/Please select different languages for translation/i)).not.toBeInTheDocument();
  });

  it('should display selected languages correctly', () => {
    const mockOnMyLanguageChange = vi.fn();
    const mockOnTheirLanguageChange = vi.fn();
    
    render(
      <LanguageSelector
        myLanguage="ta"
        theirLanguage="bn"
        onMyLanguageChange={mockOnMyLanguageChange}
        onTheirLanguageChange={mockOnTheirLanguageChange}
      />
    );
    
    const myLanguageSelect = screen.getByLabelText('Select your language') as HTMLSelectElement;
    const theirLanguageSelect = screen.getByLabelText('Select their language') as HTMLSelectElement;
    
    expect(myLanguageSelect.value).toBe('ta');
    expect(theirLanguageSelect.value).toBe('bn');
  });

  it('should have proper ARIA attributes', () => {
    const mockOnMyLanguageChange = vi.fn();
    const mockOnTheirLanguageChange = vi.fn();
    
    render(
      <LanguageSelector
        myLanguage="en"
        theirLanguage="en"
        onMyLanguageChange={mockOnMyLanguageChange}
        onTheirLanguageChange={mockOnTheirLanguageChange}
      />
    );
    
    const errorMessage = screen.getByText(/Please select different languages for translation/i);
    expect(errorMessage.closest('div')).toHaveAttribute('role', 'alert');
  });
});
