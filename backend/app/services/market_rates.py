"""
Market rates service for agricultural products
Provides mock market rates with realistic price ranges and variations
"""

import random
from typing import Dict

# Base prices for products (in rupees per kg)
BASE_PRICES = {
    "Onion": 45.0,
    "Potato": 20.0,
    "Wheat": 25.0,
    "Rice": 40.0,
    "Tomato": 35.0,
}


def get_market_rates() -> Dict[str, float]:
    """
    Get current market rates for all products.
    
    Returns mock prices with small random variation (±5%) for realism.
    
    Returns:
        Dict[str, float]: Dictionary mapping product names to prices per kg
        
    Requirements: 10.2, 10.3
    """
    rates = {}
    
    for product, base_price in BASE_PRICES.items():
        # Add random variation of ±5%
        variation = random.uniform(-0.05, 0.05)
        price = base_price * (1 + variation)
        
        # Round to 2 decimal places
        rates[product] = round(price, 2)
    
    return rates
