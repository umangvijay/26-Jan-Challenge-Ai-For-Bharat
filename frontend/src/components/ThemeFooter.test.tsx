import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ThemeFooter from './ThemeFooter';

describe('ThemeFooter', () => {
  it('should render the main footer text', () => {
    render(<ThemeFooter />);
    
    const footerText = screen.getByText(/Jai Hind – AI for Bharat 2026/i);
    expect(footerText).toBeInTheDocument();
  });

  it('should display the Preamble snippet in the background', () => {
    render(<ThemeFooter />);
    
    // Check for key phrases from the Preamble
    const preambleText = screen.getByText(/WE, THE PEOPLE OF INDIA/i);
    expect(preambleText).toBeInTheDocument();
  });

  it('should have the footer element with proper styling', () => {
    const { container } = render(<ThemeFooter />);
    
    const footer = container.querySelector('footer');
    expect(footer).toBeInTheDocument();
    expect(footer).toHaveClass('bg-gradient-to-r', 'from-saffron-500', 'to-saffron-600');
  });

  it('should have the Preamble text with reduced opacity', () => {
    const { container } = render(<ThemeFooter />);
    
    const preambleContainer = container.querySelector('[aria-hidden="true"]');
    expect(preambleContainer).toBeInTheDocument();
    expect(preambleContainer).toHaveClass('opacity-10');
  });

  it('should have responsive text sizing', () => {
    const { container } = render(<ThemeFooter />);
    
    const mainText = screen.getByText(/Jai Hind – AI for Bharat 2026/i);
    expect(mainText).toHaveClass('text-sm', 'md:text-base');
  });

  it('should render as a footer element', () => {
    const { container } = render(<ThemeFooter />);
    
    const footer = container.querySelector('footer');
    expect(footer).toBeInTheDocument();
  });

  it('should have proper accessibility attributes', () => {
    const { container } = render(<ThemeFooter />);
    
    // Background text should be hidden from screen readers
    const preambleContainer = container.querySelector('[aria-hidden="true"]');
    expect(preambleContainer).toBeInTheDocument();
  });
});
