import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Dashboard } from './Dashboard';

// Mock the useMarketRates hook
vi.mock('../hooks/useMarketRates', () => ({
  useMarketRates: () => ({
    rates: {
      Onion: 45.0,
      Potato: 20.0,
      Wheat: 25.0,
      Rice: 40.0,
      Tomato: 35.0,
    },
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

describe('Dashboard Component', () => {
  it('should render all sub-components', () => {
    const mockOnStartNegotiation = vi.fn();
    render(<Dashboard onStartNegotiation={mockOnStartNegotiation} />);
    
    // Check for main sections
    expect(screen.getByText(/Samanvay - Multilingual Mandi/i)).toBeInTheDocument();
    expect(screen.getByText(/Select Your Role/i)).toBeInTheDocument();
    expect(screen.getByText(/Select Product/i)).toBeInTheDocument();
    expect(screen.getByText(/Quantity/i)).toBeInTheDocument();
    expect(screen.getByText(/Select Languages/i)).toBeInTheDocument();
  });

  it('should disable start button when configuration is invalid', () => {
    const mockOnStartNegotiation = vi.fn();
    render(<Dashboard onStartNegotiation={mockOnStartNegotiation} />);
    
    const startButton = screen.getByText(/Start Negotiation/i);
    expect(startButton).toBeDisabled();
  });

  it('should enable start button when configuration is valid', () => {
    const mockOnStartNegotiation = vi.fn();
    render(<Dashboard onStartNegotiation={mockOnStartNegotiation} />);
    
    // Select product
    const onionButton = screen.getByLabelText('Select Onion');
    fireEvent.click(onionButton);
    
    // Enter quantity
    const quantityInput = screen.getByLabelText(/Enter quantity in kilograms/i);
    fireEvent.change(quantityInput, { target: { value: '10' } });
    
    // Languages are already different by default (en and hi)
    
    const startButton = screen.getByText(/Start Negotiation/i);
    expect(startButton).not.toBeDisabled();
  });

  it('should call onStartNegotiation with correct config when button is clicked', () => {
    const mockOnStartNegotiation = vi.fn();
    render(<Dashboard onStartNegotiation={mockOnStartNegotiation} />);
    
    // Select product
    const onionButton = screen.getByLabelText('Select Onion');
    fireEvent.click(onionButton);
    
    // Enter quantity
    const quantityInput = screen.getByLabelText(/Enter quantity in kilograms/i);
    fireEvent.change(quantityInput, { target: { value: '15' } });
    
    // Click start button
    const startButton = screen.getByText(/Start Negotiation/i);
    fireEvent.click(startButton);
    
    expect(mockOnStartNegotiation).toHaveBeenCalledWith({
      role: 'farmer',
      product: 'Onion',
      quantity: 15,
      myLanguage: 'en',
      theirLanguage: 'hi',
    });
  });

  it('should show validation errors when configuration is incomplete', () => {
    const mockOnStartNegotiation = vi.fn();
    render(<Dashboard onStartNegotiation={mockOnStartNegotiation} />);
    
    // Should show validation errors
    expect(screen.getByText(/Please select a product/i)).toBeInTheDocument();
    expect(screen.getByText(/Please enter a valid quantity/i)).toBeInTheDocument();
  });

  it('should update role when role toggle is clicked', () => {
    const mockOnStartNegotiation = vi.fn();
    render(<Dashboard onStartNegotiation={mockOnStartNegotiation} />);
    
    const traderButton = screen.getByText(/Trader \(Buyer\)/i);
    fireEvent.click(traderButton);
    
    // Complete the configuration
    const onionButton = screen.getByLabelText('Select Onion');
    fireEvent.click(onionButton);
    
    const quantityInput = screen.getByLabelText(/Enter quantity in kilograms/i);
    fireEvent.change(quantityInput, { target: { value: '10' } });
    
    const startButton = screen.getByText(/Start Negotiation/i);
    fireEvent.click(startButton);
    
    expect(mockOnStartNegotiation).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'trader' })
    );
  });

  it('should show error when same language is selected', () => {
    const mockOnStartNegotiation = vi.fn();
    render(<Dashboard onStartNegotiation={mockOnStartNegotiation} />);
    
    // Change their language to match my language
    const theirLanguageSelect = screen.getByLabelText('Select their language');
    fireEvent.change(theirLanguageSelect, { target: { value: 'en' } });
    
    expect(screen.getByText(/Please select different languages for translation/i)).toBeInTheDocument();
    expect(screen.getByText(/Please select different languages/i)).toBeInTheDocument();
  });

  it('should display session info when configuration is valid', () => {
    const mockOnStartNegotiation = vi.fn();
    render(<Dashboard onStartNegotiation={mockOnStartNegotiation} />);
    
    // Complete configuration
    const onionButton = screen.getByLabelText('Select Onion');
    fireEvent.click(onionButton);
    
    const quantityInput = screen.getByLabelText(/Enter quantity in kilograms/i);
    fireEvent.change(quantityInput, { target: { value: '25' } });
    
    // Should show ready message
    expect(screen.getByText(/Ready to negotiate: 25 Kg of Onion/i)).toBeInTheDocument();
  });

  it('should display market rates ticker', () => {
    const mockOnStartNegotiation = vi.fn();
    render(<Dashboard onStartNegotiation={mockOnStartNegotiation} />);
    
    expect(screen.getByText("Today's Market Rates")).toBeInTheDocument();
  });
});
