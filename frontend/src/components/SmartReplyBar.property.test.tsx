/**
 * Property-Based Tests for SmartReplyBar Component
 * 
 * Tests universal properties that should hold for all valid inputs
 * using fast-check for randomized input generation.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { SmartReplyBar } from './SmartReplyBar';

describe('SmartReplyBar Property Tests', () => {
  afterEach(() => {
    cleanup();
  });
  /**
   * Property 18: Smart Reply Immediate Send
   * For any smart reply button click, the system should immediately 
   * create and send a message with that button's text, without 
   * requiring additional user confirmation.
   * 
   * **Validates: Requirements 8.3**
   */
  it('Property 18: should immediately send message on any smart reply button click', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(0, 1, 2), // Button index (0-2 for the 3 buttons)
        fc.boolean(), // disabled state
        (buttonIndex, disabled) => {
          const mockOnReplyClick = vi.fn();
          render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={disabled} />);

          // Get all buttons
          const buttons = screen.getAllByRole('button');
          const targetButton = buttons[buttonIndex];
          const buttonText = targetButton.textContent || '';

          // Click the button
          fireEvent.click(targetButton);

          if (disabled) {
            // When disabled, callback should NOT be called
            expect(mockOnReplyClick).not.toHaveBeenCalled();
          } else {
            // When enabled, callback should be called immediately with button text
            expect(mockOnReplyClick).toHaveBeenCalledTimes(1);
            expect(mockOnReplyClick).toHaveBeenCalledWith(buttonText);
            
            // No additional confirmation should be required
            // (verified by single call count)
          }
        }
      ),
      { numRuns: 150 }
    );
  });

  /**
   * Property 19: Smart Reply Translation
   * For any smart reply message sent, the system should translate it 
   * using the configured language settings before displaying it in the chat.
   * 
   * Note: This property tests that the callback is invoked with the exact
   * text that needs to be translated. The actual translation happens in the
   * parent component (NegotiationRoom), but SmartReplyBar must pass the
   * correct text to enable translation.
   * 
   * **Validates: Requirements 8.4**
   */
  it('Property 19: should pass correct text for translation on any smart reply click', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(0, 1, 2), // Button index
        (buttonIndex) => {
          const mockOnReplyClick = vi.fn();
          render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={false} />);

          // Expected texts for each button
          const expectedTexts = [
            'Isse kam nahi hoga',
            'Deal Pakki!',
            'Thoda aur badhao'
          ];

          // Get the button and click it
          const buttons = screen.getAllByRole('button');
          const targetButton = buttons[buttonIndex];
          fireEvent.click(targetButton);

          // Verify the callback receives the exact text that should be translated
          expect(mockOnReplyClick).toHaveBeenCalledWith(expectedTexts[buttonIndex]);
          
          // The text should be one of the predefined phrases
          const calledText = mockOnReplyClick.mock.calls[0][0];
          expect(expectedTexts).toContain(calledText);
          
          // The text should be non-empty (translatable)
          expect(calledText.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 150 }
    );
  });

  /**
   * Additional property: Multiple rapid clicks should trigger multiple sends
   * This ensures the component doesn't debounce or throttle clicks
   */
  it('should trigger callback for each click in rapid succession', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }), // Number of rapid clicks
        fc.constantFrom(0, 1, 2), // Button index
        (clickCount, buttonIndex) => {
          const mockOnReplyClick = vi.fn();
          render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={false} />);

          const buttons = screen.getAllByRole('button');
          const targetButton = buttons[buttonIndex];
          const buttonText = targetButton.textContent || '';

          // Perform rapid clicks
          for (let i = 0; i < clickCount; i++) {
            fireEvent.click(targetButton);
          }

          // Each click should trigger a callback
          expect(mockOnReplyClick).toHaveBeenCalledTimes(clickCount);
          
          // All calls should have the same text
          mockOnReplyClick.mock.calls.forEach(call => {
            expect(call[0]).toBe(buttonText);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: All buttons should be functional
   * Verifies that every button can trigger the callback
   */
  it('should allow any button to trigger callback when enabled', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(0, 1, 2), { minLength: 1, maxLength: 10 }), // Sequence of button clicks
        (buttonSequence) => {
          const mockOnReplyClick = vi.fn();
          render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={false} />);

          const buttons = screen.getAllByRole('button');
          const expectedTexts = [
            'Isse kam nahi hoga',
            'Deal Pakki!',
            'Thoda aur badhao'
          ];

          // Click buttons in the specified sequence
          buttonSequence.forEach(buttonIndex => {
            fireEvent.click(buttons[buttonIndex]);
          });

          // Verify all clicks were registered
          expect(mockOnReplyClick).toHaveBeenCalledTimes(buttonSequence.length);

          // Verify each call had the correct text
          buttonSequence.forEach((buttonIndex, callIndex) => {
            expect(mockOnReplyClick.mock.calls[callIndex][0]).toBe(expectedTexts[buttonIndex]);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Disabled state should prevent all callbacks
   * Ensures that when disabled, no button can trigger the callback
   */
  it('should prevent all callbacks when disabled regardless of clicks', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(0, 1, 2), { minLength: 1, maxLength: 10 }), // Sequence of button clicks
        (buttonSequence) => {
          const mockOnReplyClick = vi.fn();
          render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={true} />);

          const buttons = screen.getAllByRole('button');

          // Try to click buttons in the specified sequence
          buttonSequence.forEach(buttonIndex => {
            fireEvent.click(buttons[buttonIndex]);
          });

          // No callbacks should have been triggered
          expect(mockOnReplyClick).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Button text should always match predefined phrases
   * Ensures consistency of smart reply phrases
   */
  it('should always display the three predefined phrases in correct order', () => {
    fc.assert(
      fc.property(
        fc.boolean(), // disabled state (shouldn't affect text)
        (disabled) => {
          const mockOnReplyClick = vi.fn();
          render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={disabled} />);

          const buttons = screen.getAllByRole('button');
          
          // Verify we have exactly 3 buttons
          expect(buttons).toHaveLength(3);

          // Verify the text of each button
          expect(buttons[0].textContent).toBe('Isse kam nahi hoga');
          expect(buttons[1].textContent).toBe('Deal Pakki!');
          expect(buttons[2].textContent).toBe('Thoda aur badhao');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Callback should always receive string type
   * Ensures type safety of the callback parameter
   */
  it('should always pass string type to callback', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(0, 1, 2), // Button index
        (buttonIndex) => {
          const mockOnReplyClick = vi.fn();
          render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={false} />);

          const buttons = screen.getAllByRole('button');
          fireEvent.click(buttons[buttonIndex]);

          // Verify callback was called with a string
          expect(mockOnReplyClick).toHaveBeenCalledTimes(1);
          const argument = mockOnReplyClick.mock.calls[0][0];
          expect(typeof argument).toBe('string');
          expect(argument.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Buttons should maintain accessibility attributes
   * Ensures ARIA labels are present for all buttons
   */
  it('should always have proper ARIA labels for accessibility', () => {
    fc.assert(
      fc.property(
        fc.boolean(), // disabled state
        (disabled) => {
          const mockOnReplyClick = vi.fn();
          render(<SmartReplyBar onReplyClick={mockOnReplyClick} disabled={disabled} />);

          const expectedPhrases = [
            'Isse kam nahi hoga',
            'Deal Pakki!',
            'Thoda aur badhao'
          ];

          // Verify each button has proper ARIA label
          expectedPhrases.forEach(phrase => {
            const button = screen.getByLabelText(`Send quick reply: ${phrase}`);
            expect(button).toBeInTheDocument();
            expect(button.tagName).toBe('BUTTON');
          });

          // Verify group has proper ARIA label
          const group = screen.getByRole('group', { name: 'Smart reply suggestions' });
          expect(group).toBeInTheDocument();
        }
      ),
      { numRuns: 100 }
    );
  });
});
