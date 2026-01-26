import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import AshokaChakraLoader from './AshokaChakraLoader';

describe('AshokaChakraLoader', () => {
  it('should render with default medium size', () => {
    render(<AshokaChakraLoader />);
    const loader = screen.getByRole('status', { name: 'Loading' });
    expect(loader).toBeInTheDocument();
    
    const svg = loader.querySelector('svg');
    expect(svg).toHaveAttribute('width', '48');
    expect(svg).toHaveAttribute('height', '48');
  });

  it('should render with small size variant', () => {
    render(<AshokaChakraLoader size="sm" />);
    const loader = screen.getByRole('status', { name: 'Loading' });
    const svg = loader.querySelector('svg');
    expect(svg).toHaveAttribute('width', '32');
    expect(svg).toHaveAttribute('height', '32');
  });

  it('should render with large size variant', () => {
    render(<AshokaChakraLoader size="lg" />);
    const loader = screen.getByRole('status', { name: 'Loading' });
    const svg = loader.querySelector('svg');
    expect(svg).toHaveAttribute('width', '64');
    expect(svg).toHaveAttribute('height', '64');
  });

  it('should render exactly 24 spokes', () => {
    render(<AshokaChakraLoader />);
    const loader = screen.getByRole('status', { name: 'Loading' });
    const svg = loader.querySelector('svg');
    const spokes = svg?.querySelectorAll('line');
    expect(spokes).toHaveLength(24);
  });

  it('should use navy blue color (#000080) for all elements', () => {
    render(<AshokaChakraLoader />);
    const loader = screen.getByRole('status', { name: 'Loading' });
    const svg = loader.querySelector('svg');
    
    // Check outer circle
    const outerCircle = svg?.querySelector('circle:first-of-type');
    expect(outerCircle).toHaveAttribute('stroke', '#000080');
    
    // Check inner circle
    const innerCircle = svg?.querySelector('circle:nth-of-type(2)');
    expect(innerCircle).toHaveAttribute('stroke', '#000080');
    
    // Check center dot
    const centerDot = svg?.querySelector('circle:last-of-type');
    expect(centerDot).toHaveAttribute('fill', '#000080');
    
    // Check spokes
    const spokes = svg?.querySelectorAll('line');
    spokes?.forEach((spoke) => {
      expect(spoke).toHaveAttribute('stroke', '#000080');
    });
  });

  it('should have rotation animation applied', () => {
    render(<AshokaChakraLoader />);
    const loader = screen.getByRole('status', { name: 'Loading' });
    const svg = loader.querySelector('svg');
    
    expect(svg).toHaveClass('ashoka-chakra-loader');
    expect(svg).toHaveStyle({ animation: 'spin 2s linear infinite' });
  });

  it('should have proper accessibility attributes', () => {
    render(<AshokaChakraLoader />);
    const loader = screen.getByRole('status', { name: 'Loading' });
    expect(loader).toHaveAttribute('aria-label', 'Loading');
  });

  it('should render circles with correct structure', () => {
    render(<AshokaChakraLoader />);
    const loader = screen.getByRole('status', { name: 'Loading' });
    const svg = loader.querySelector('svg');
    const circles = svg?.querySelectorAll('circle');
    
    // Should have 3 circles: outer, inner, and center dot
    expect(circles).toHaveLength(3);
    
    // Outer and inner circles should have no fill
    expect(circles?.[0]).toHaveAttribute('fill', 'none');
    expect(circles?.[1]).toHaveAttribute('fill', 'none');
    
    // Center dot should have fill
    expect(circles?.[2]).toHaveAttribute('fill', '#000080');
  });
});
