import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MessageBubble } from './MessageBubble';
import { Message } from '../types';

describe('MessageBubble Component', () => {
  const mockMessage: Message = {
    id: '1',
    originalText: 'Hello',
    translatedText: 'नमस्ते',
    sender: 'user',
    timestamp: new Date('2026-01-26T10:00:00'),
  };

  it('should display translated text prominently', () => {
    const mockOnSpeakerClick = vi.fn();
    render(<MessageBubble message={mockMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    const translatedText = screen.getByText('नमस्ते');
    expect(translatedText).toBeInTheDocument();
    expect(translatedText.className).toContain('text-lg');
    expect(translatedText.className).toContain('font-semibold');
  });

  it('should display original text in smaller gray font', () => {
    const mockOnSpeakerClick = vi.fn();
    render(<MessageBubble message={mockMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    const originalText = screen.getByText('Hello');
    expect(originalText).toBeInTheDocument();
    expect(originalText.className).toContain('text-sm');
    expect(originalText.className).toContain('italic');
  });

  it('should display speaker icon', () => {
    const mockOnSpeakerClick = vi.fn();
    render(<MessageBubble message={mockMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    const speakerButton = screen.getByLabelText('Play text-to-speech');
    expect(speakerButton).toBeInTheDocument();
  });

  it('should call onSpeakerClick when speaker icon is clicked', () => {
    const mockOnSpeakerClick = vi.fn();
    render(<MessageBubble message={mockMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    const speakerButton = screen.getByLabelText('Play text-to-speech');
    fireEvent.click(speakerButton);
    
    expect(mockOnSpeakerClick).toHaveBeenCalledWith('नमस्ते');
  });

  it('should align user messages to the right', () => {
    const mockOnSpeakerClick = vi.fn();
    const { container } = render(<MessageBubble message={mockMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('justify-end');
  });

  it('should align other messages to the left', () => {
    const mockOnSpeakerClick = vi.fn();
    const otherMessage: Message = { ...mockMessage, sender: 'other' };
    const { container } = render(<MessageBubble message={otherMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain('justify-start');
  });

  it('should apply orange gradient for user messages', () => {
    const mockOnSpeakerClick = vi.fn();
    render(<MessageBubble message={mockMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    const bubble = screen.getByText('नमस्ते').closest('div');
    expect(bubble?.className).toContain('from-orange-500');
    expect(bubble?.className).toContain('to-orange-600');
  });

  it('should apply white background for other messages', () => {
    const mockOnSpeakerClick = vi.fn();
    const otherMessage: Message = { ...mockMessage, sender: 'other' };
    render(<MessageBubble message={otherMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    const bubble = screen.getByText('नमस्ते').closest('div');
    expect(bubble?.className).toContain('bg-white');
  });

  it('should display timestamp', () => {
    const mockOnSpeakerClick = vi.fn();
    render(<MessageBubble message={mockMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    // Timestamp should be displayed (format may vary by locale)
    expect(screen.getByText(/10:00/)).toBeInTheDocument();
  });

  it('should show pulse animation when playing', () => {
    const mockOnSpeakerClick = vi.fn();
    const playingMessage: Message = { ...mockMessage, isPlaying: true };
    render(<MessageBubble message={playingMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    const speakerButton = screen.getByLabelText('Play text-to-speech');
    expect(speakerButton.className).toContain('animate-pulse');
  });

  it('should not show pulse animation when not playing', () => {
    const mockOnSpeakerClick = vi.fn();
    const notPlayingMessage: Message = { ...mockMessage, isPlaying: false };
    render(<MessageBubble message={notPlayingMessage} onSpeakerClick={mockOnSpeakerClick} />);
    
    const speakerButton = screen.getByLabelText('Play text-to-speech');
    expect(speakerButton.className).not.toContain('animate-pulse');
  });
});
