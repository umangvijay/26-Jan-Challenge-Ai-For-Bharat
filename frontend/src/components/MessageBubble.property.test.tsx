import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import * as fc from 'fast-check';
import { MessageBubble } from './MessageBubble';
import { Message } from '../types';

describe('MessageBubble Property Tests', () => {
  /**
   * Property 12: Speaker Icon Presence
   * For any translated message displayed in the negotiation room, 
   * a speaker icon should be rendered as part of the message bubble.
   * 
   * **Validates: Requirements 6.1**
   */
  it('Property 12: should always display speaker icon for any message', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }), // originalText
        fc.string({ minLength: 1, maxLength: 500 }), // translatedText
        fc.constantFrom('user' as const, 'other' as const), // sender
        fc.date(), // timestamp
        fc.option(fc.float({ min: -1, max: 1 }), { nil: undefined }), // sentimentScore
        fc.option(fc.boolean(), { nil: undefined }), // isPlaying
        (originalText, translatedText, sender, timestamp, sentimentScore, isPlaying) => {
          const message: Message = {
            id: fc.sample(fc.uuid(), 1)[0],
            originalText,
            translatedText,
            sender,
            timestamp,
            sentimentScore,
            isPlaying,
          };

          const mockOnSpeakerClick = vi.fn();
          render(<MessageBubble message={message} onSpeakerClick={mockOnSpeakerClick} />);

          // Speaker icon should always be present
          const speakerButton = screen.getByLabelText('Play text-to-speech');
          expect(speakerButton).toBeInTheDocument();
          
          // Speaker button should be clickable
          expect(speakerButton).toHaveAttribute('type', 'button');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 16: Message Display Structure
   * For any translated message bubble, the translated text should be 
   * displayed prominently in large font at the top, and the original 
   * text should be displayed below in smaller gray font.
   * 
   * **Validates: Requirements 7.2, 7.3**
   */
  it('Property 16: should always display translated text prominently and original text below', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }), // originalText
        fc.string({ minLength: 1, maxLength: 500 }), // translatedText
        fc.constantFrom('user' as const, 'other' as const), // sender
        fc.date(), // timestamp
        (originalText, translatedText, sender, timestamp) => {
          const message: Message = {
            id: fc.sample(fc.uuid(), 1)[0],
            originalText,
            translatedText,
            sender,
            timestamp,
          };

          const mockOnSpeakerClick = vi.fn();
          render(<MessageBubble message={message} onSpeakerClick={mockOnSpeakerClick} />);

          // Translated text should be displayed prominently
          const translatedElement = screen.getByText(translatedText);
          expect(translatedElement).toBeInTheDocument();
          expect(translatedElement.className).toContain('text-lg');
          expect(translatedElement.className).toContain('font-semibold');

          // Original text should be displayed below in smaller font
          const originalElement = screen.getByText(originalText);
          expect(originalElement).toBeInTheDocument();
          expect(originalElement.className).toContain('text-sm');
          expect(originalElement.className).toContain('italic');

          // Original text should have gray styling
          const isUser = sender === 'user';
          if (isUser) {
            expect(originalElement.className).toContain('text-orange-100');
          } else {
            expect(originalElement.className).toContain('text-gray-500');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 17: Message Alignment by Sender
   * For any message in the chat, if the sender is "user" it should be 
   * right-aligned, and if the sender is "other" it should be left-aligned.
   * 
   * **Validates: Requirements 7.5**
   */
  it('Property 17: should align user messages right and other messages left', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }), // originalText
        fc.string({ minLength: 1, maxLength: 500 }), // translatedText
        fc.constantFrom('user' as const, 'other' as const), // sender
        fc.date(), // timestamp
        (originalText, translatedText, sender, timestamp) => {
          const message: Message = {
            id: fc.sample(fc.uuid(), 1)[0],
            originalText,
            translatedText,
            sender,
            timestamp,
          };

          const mockOnSpeakerClick = vi.fn();
          const { container } = render(<MessageBubble message={message} onSpeakerClick={mockOnSpeakerClick} />);

          // Get the wrapper div (first child)
          const wrapper = container.firstChild as HTMLElement;
          expect(wrapper).toBeInTheDocument();

          // Check alignment based on sender
          if (sender === 'user') {
            expect(wrapper.className).toContain('justify-end');
            expect(wrapper.className).not.toContain('justify-start');
          } else {
            expect(wrapper.className).toContain('justify-start');
            expect(wrapper.className).not.toContain('justify-end');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Speaker icon should trigger callback with translated text
   */
  it('should always call onSpeakerClick with translated text for any message', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }), // originalText
        fc.string({ minLength: 1, maxLength: 500 }), // translatedText
        fc.constantFrom('user' as const, 'other' as const), // sender
        fc.date(), // timestamp
        (originalText, translatedText, sender, timestamp) => {
          const message: Message = {
            id: fc.sample(fc.uuid(), 1)[0],
            originalText,
            translatedText,
            sender,
            timestamp,
          };

          const mockOnSpeakerClick = vi.fn();
          render(<MessageBubble message={message} onSpeakerClick={mockOnSpeakerClick} />);

          // Click the speaker button
          const speakerButton = screen.getByLabelText('Play text-to-speech');
          speakerButton.click();

          // Callback should be called with translated text
          expect(mockOnSpeakerClick).toHaveBeenCalledWith(translatedText);
          expect(mockOnSpeakerClick).toHaveBeenCalledTimes(1);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: User messages should have orange gradient styling
   */
  it('should always apply orange gradient for user messages', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }), // originalText
        fc.string({ minLength: 1, maxLength: 500 }), // translatedText
        fc.date(), // timestamp
        (originalText, translatedText, timestamp) => {
          const message: Message = {
            id: fc.sample(fc.uuid(), 1)[0],
            originalText,
            translatedText,
            sender: 'user',
            timestamp,
          };

          const mockOnSpeakerClick = vi.fn();
          render(<MessageBubble message={message} onSpeakerClick={mockOnSpeakerClick} />);

          // Find the bubble div (contains the translated text)
          const bubble = screen.getByText(translatedText).closest('div');
          expect(bubble).toBeInTheDocument();
          expect(bubble?.className).toContain('from-orange-500');
          expect(bubble?.className).toContain('to-orange-600');
          expect(bubble?.className).toContain('text-white');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Other messages should have white background styling
   */
  it('should always apply white background for other messages', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }), // originalText
        fc.string({ minLength: 1, maxLength: 500 }), // translatedText
        fc.date(), // timestamp
        (originalText, translatedText, timestamp) => {
          const message: Message = {
            id: fc.sample(fc.uuid(), 1)[0],
            originalText,
            translatedText,
            sender: 'other',
            timestamp,
          };

          const mockOnSpeakerClick = vi.fn();
          render(<MessageBubble message={message} onSpeakerClick={mockOnSpeakerClick} />);

          // Find the bubble div (contains the translated text)
          const bubble = screen.getByText(translatedText).closest('div');
          expect(bubble).toBeInTheDocument();
          expect(bubble?.className).toContain('bg-white');
          expect(bubble?.className).toContain('text-gray-800');
          expect(bubble?.className).toContain('border');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Playing state should show pulse animation
   */
  it('should show pulse animation when isPlaying is true', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }), // originalText
        fc.string({ minLength: 1, maxLength: 500 }), // translatedText
        fc.constantFrom('user' as const, 'other' as const), // sender
        fc.date(), // timestamp
        (originalText, translatedText, sender, timestamp) => {
          const message: Message = {
            id: fc.sample(fc.uuid(), 1)[0],
            originalText,
            translatedText,
            sender,
            timestamp,
            isPlaying: true,
          };

          const mockOnSpeakerClick = vi.fn();
          render(<MessageBubble message={message} onSpeakerClick={mockOnSpeakerClick} />);

          const speakerButton = screen.getByLabelText('Play text-to-speech');
          expect(speakerButton.className).toContain('animate-pulse');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Non-playing state should not show pulse animation
   */
  it('should not show pulse animation when isPlaying is false or undefined', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }), // originalText
        fc.string({ minLength: 1, maxLength: 500 }), // translatedText
        fc.constantFrom('user' as const, 'other' as const), // sender
        fc.date(), // timestamp
        fc.option(fc.constant(false), { nil: undefined }), // isPlaying (false or undefined)
        (originalText, translatedText, sender, timestamp, isPlaying) => {
          const message: Message = {
            id: fc.sample(fc.uuid(), 1)[0],
            originalText,
            translatedText,
            sender,
            timestamp,
            isPlaying,
          };

          const mockOnSpeakerClick = vi.fn();
          render(<MessageBubble message={message} onSpeakerClick={mockOnSpeakerClick} />);

          const speakerButton = screen.getByLabelText('Play text-to-speech');
          expect(speakerButton.className).not.toContain('animate-pulse');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional property: Timestamp should always be displayed
   */
  it('should always display timestamp for any message', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 500 }), // originalText
        fc.string({ minLength: 1, maxLength: 500 }), // translatedText
        fc.constantFrom('user' as const, 'other' as const), // sender
        fc.date({ min: new Date('2020-01-01'), max: new Date('2030-12-31') }), // timestamp
        (originalText, translatedText, sender, timestamp) => {
          const message: Message = {
            id: fc.sample(fc.uuid(), 1)[0],
            originalText,
            translatedText,
            sender,
            timestamp,
          };

          const mockOnSpeakerClick = vi.fn();
          const { container } = render(<MessageBubble message={message} onSpeakerClick={mockOnSpeakerClick} />);

          // Timestamp should be displayed (format: HH:MM)
          const timeString = timestamp.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          });
          
          // Check if timestamp is in the document
          const timestampElement = container.querySelector('.text-xs');
          expect(timestampElement).toBeInTheDocument();
          expect(timestampElement?.textContent).toBe(timeString);
        }
      ),
      { numRuns: 100 }
    );
  });
});
