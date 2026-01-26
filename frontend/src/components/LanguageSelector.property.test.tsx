import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import * as fc from 'fast-check';
import { LanguageSelector } from './LanguageSelector';
import { Language } from '../types';

const VALID_LANGUAGES: Language[] = ['hi', 'en', 'ta', 'mr', 'bn'];

describe('LanguageSelector Property Tests', () => {
  /**
   * Property 5: Language Selection Uniqueness
   * For any language configuration, if "My Language" and "Their Language" 
   * have the same value, the system should mark the configuration as invalid 
   * and prevent session start.
   * 
   * **Validates: Requirements 3.3**
   */
  it('Property 5: should show error when same language is selected', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...VALID_LANGUAGES),
        (language) => {
          const mockOnMyLanguageChange = vi.fn();
          const mockOnTheirLanguageChange = vi.fn();
          
          render(
            <LanguageSelector
              myLanguage={language}
              theirLanguage={language}
              onMyLanguageChange={mockOnMyLanguageChange}
              onTheirLanguageChange={mockOnTheirLanguageChange}
            />
          );
          
          // Error message should be displayed
          expect(screen.getByText(/Please select different languages for translation/i)).toBeInTheDocument();
          
          // Error should have alert role
          const errorElement = screen.getByText(/Please select different languages for translation/i);
          expect(errorElement.closest('div')).toHaveAttribute('role', 'alert');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: No error when different languages selected
   */
  it('should not show error when different languages are selected', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...VALID_LANGUAGES),
        fc.constantFrom(...VALID_LANGUAGES),
        (myLang, theirLang) => {
          // Skip if languages are the same
          fc.pre(myLang !== theirLang);
          
          const mockOnMyLanguageChange = vi.fn();
          const mockOnTheirLanguageChange = vi.fn();
          
          render(
            <LanguageSelector
              myLanguage={myLang}
              theirLanguage={theirLang}
              onMyLanguageChange={mockOnMyLanguageChange}
              onTheirLanguageChange={mockOnTheirLanguageChange}
            />
          );
          
          // No error message should be displayed
          expect(screen.queryByText(/Please select different languages for translation/i)).not.toBeInTheDocument();
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: All languages should be available in both dropdowns
   */
  it('should display all 5 languages in both dropdowns for any selection', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...VALID_LANGUAGES),
        fc.constantFrom(...VALID_LANGUAGES),
        (myLang, theirLang) => {
          const mockOnMyLanguageChange = vi.fn();
          const mockOnTheirLanguageChange = vi.fn();
          
          render(
            <LanguageSelector
              myLanguage={myLang}
              theirLanguage={theirLang}
              onMyLanguageChange={mockOnMyLanguageChange}
              onTheirLanguageChange={mockOnTheirLanguageChange}
            />
          );
          
          const myLanguageSelect = screen.getByLabelText('Select your language');
          const theirLanguageSelect = screen.getByLabelText('Select their language');
          
          // Both dropdowns should have 5 options
          expect(myLanguageSelect.querySelectorAll('option')).toHaveLength(5);
          expect(theirLanguageSelect.querySelectorAll('option')).toHaveLength(5);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Selected values should be reflected correctly
   */
  it('should display correct selected values for any language pair', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...VALID_LANGUAGES),
        fc.constantFrom(...VALID_LANGUAGES),
        (myLang, theirLang) => {
          const mockOnMyLanguageChange = vi.fn();
          const mockOnTheirLanguageChange = vi.fn();
          
          render(
            <LanguageSelector
              myLanguage={myLang}
              theirLanguage={theirLang}
              onMyLanguageChange={mockOnMyLanguageChange}
              onTheirLanguageChange={mockOnTheirLanguageChange}
            />
          );
          
          const myLanguageSelect = screen.getByLabelText('Select your language') as HTMLSelectElement;
          const theirLanguageSelect = screen.getByLabelText('Select their language') as HTMLSelectElement;
          
          // Selected values should match props
          expect(myLanguageSelect.value).toBe(myLang);
          expect(theirLanguageSelect.value).toBe(theirLang);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Dropdowns should always be accessible
   */
  it('should have proper accessibility attributes for any language selection', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...VALID_LANGUAGES),
        fc.constantFrom(...VALID_LANGUAGES),
        (myLang, theirLang) => {
          const mockOnMyLanguageChange = vi.fn();
          const mockOnTheirLanguageChange = vi.fn();
          
          render(
            <LanguageSelector
              myLanguage={myLang}
              theirLanguage={theirLang}
              onMyLanguageChange={mockOnMyLanguageChange}
              onTheirLanguageChange={mockOnTheirLanguageChange}
            />
          );
          
          const myLanguageSelect = screen.getByLabelText('Select your language');
          const theirLanguageSelect = screen.getByLabelText('Select their language');
          
          // Both should have aria-label
          expect(myLanguageSelect).toHaveAttribute('aria-label');
          expect(theirLanguageSelect).toHaveAttribute('aria-label');
          
          // Both should have id
          expect(myLanguageSelect).toHaveAttribute('id');
          expect(theirLanguageSelect).toHaveAttribute('id');
        }
      ),
      { numRuns: 100 }
    );
  });
});
