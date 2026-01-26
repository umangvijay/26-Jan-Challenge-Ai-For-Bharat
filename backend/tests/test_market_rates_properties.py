"""
Property-Based Tests for /market-rates endpoint

This module contains property-based tests using Hypothesis to verify
the correctness properties of the market rates API endpoint.
"""

import pytest
from fastapi.testclient import TestClient
from hypothesis import given, strategies as st, settings
from app.main import app

client = TestClient(app)


class TestMarketRatesPropertyBased:
    """Property-based tests for GET /market-rates endpoint using Hypothesis"""

    @settings(max_examples=100, deadline=5000)
    @given(st.integers(min_value=0, max_value=100))
    def test_property_22_market_rates_product_coverage(self, _iteration):
        """
        Property 22: Market Rates Product Coverage
        
        **Validates: Requirements 10.2**
        
        For any GET request to /market-rates, the response should include 
        price entries for all five products: Onion, Potato, Wheat, Rice, 
        and Tomato.
        """
        response = client.get("/market-rates")
        
        # Should always return 200
        assert response.status_code == 200, \
            "Market rates endpoint should always return 200 OK"
        
        data = response.json()
        
        # Verify response has 'rates' field
        assert "rates" in data, \
            "Response must contain 'rates' field"
        
        rates = data["rates"]
        
        # Verify rates is a dictionary
        assert isinstance(rates, dict), \
            f"Rates should be a dictionary, got {type(rates)}"
        
        # Define expected products
        expected_products = {"Onion", "Potato", "Wheat", "Rice", "Tomato"}
        actual_products = set(rates.keys())
        
        # Verify all 5 products are present
        assert expected_products == actual_products, \
            f"Expected products {expected_products}, but got {actual_products}. " \
            f"Missing: {expected_products - actual_products}, " \
            f"Extra: {actual_products - expected_products}"
        
        # Verify exactly 5 products (no more, no less)
        assert len(rates) == 5, \
            f"Expected exactly 5 products, got {len(rates)}"

    @settings(max_examples=100, deadline=5000)
    @given(st.integers(min_value=0, max_value=100))
    def test_property_23_market_rates_data_type(self, _iteration):
        """
        Property 23: Market Rates Data Type
        
        **Validates: Requirements 10.3**
        
        For any price value in the /market-rates response, the value should 
        be a numeric type (float or integer) representing rupees per kilogram.
        """
        response = client.get("/market-rates")
        
        # Should always return 200
        assert response.status_code == 200, \
            "Market rates endpoint should always return 200 OK"
        
        data = response.json()
        rates = data["rates"]
        
        # Verify all prices are numeric
        for product, price in rates.items():
            assert isinstance(price, (int, float)), \
                f"Price for {product} should be numeric (int or float), " \
                f"but got {type(price).__name__}: {price}"
            
            # Verify prices are positive (reasonable constraint)
            assert price > 0, \
                f"Price for {product} should be positive, got {price}"
            
            # Verify prices are reasonable (not NaN, not Infinity)
            assert not (isinstance(price, float) and (
                price != price or  # NaN check
                price == float('inf') or 
                price == float('-inf')
            )), f"Price for {product} should be a valid number, got {price}"

    @settings(max_examples=50, deadline=5000)
    @given(st.integers(min_value=0, max_value=50))
    def test_property_22_and_23_combined(self, _iteration):
        """
        Combined Property Test: Product Coverage + Data Type
        
        **Validates: Requirements 10.2, 10.3**
        
        Verifies both properties together: all 5 products are present AND
        all prices are numeric types.
        """
        response = client.get("/market-rates")
        
        assert response.status_code == 200
        data = response.json()
        
        # Property 22: All products present
        expected_products = {"Onion", "Potato", "Wheat", "Rice", "Tomato"}
        rates = data["rates"]
        actual_products = set(rates.keys())
        
        assert expected_products == actual_products, \
            f"Product coverage failed. Expected {expected_products}, got {actual_products}"
        
        # Property 23: All prices are numeric
        for product in expected_products:
            price = rates[product]
            assert isinstance(price, (int, float)), \
                f"Data type validation failed for {product}: " \
                f"expected numeric, got {type(price).__name__}"
            assert price > 0, \
                f"Price validation failed for {product}: " \
                f"expected positive number, got {price}"

    @settings(max_examples=30, deadline=5000)
    @given(st.integers(min_value=0, max_value=30))
    def test_property_response_structure_consistency(self, _iteration):
        """
        Additional Property: Response Structure Consistency
        
        Verifies that the response structure is consistent across multiple calls.
        """
        response = client.get("/market-rates")
        
        assert response.status_code == 200
        data = response.json()
        
        # Verify top-level structure
        assert "rates" in data, "Response must have 'rates' field"
        assert "timestamp" in data, "Response must have 'timestamp' field"
        
        # Verify rates structure
        rates = data["rates"]
        assert isinstance(rates, dict), "Rates must be a dictionary"
        
        # Verify timestamp is a string
        assert isinstance(data["timestamp"], str), \
            f"Timestamp should be string, got {type(data['timestamp'])}"
        
        # Verify timestamp is not empty
        assert len(data["timestamp"]) > 0, "Timestamp should not be empty"

    @settings(max_examples=20, deadline=5000)
    @given(st.integers(min_value=0, max_value=20))
    def test_property_price_ranges_reasonable(self, _iteration):
        """
        Additional Property: Price Ranges Are Reasonable
        
        Verifies that prices are within reasonable ranges for agricultural products
        (not negative, not absurdly high).
        """
        response = client.get("/market-rates")
        
        assert response.status_code == 200
        data = response.json()
        rates = data["rates"]
        
        # Define reasonable price ranges (in rupees per kg)
        # These are generous ranges to account for market variations
        MIN_PRICE = 0.1  # Minimum 10 paise per kg
        MAX_PRICE = 10000  # Maximum 10,000 rupees per kg
        
        for product, price in rates.items():
            assert MIN_PRICE <= price <= MAX_PRICE, \
                f"Price for {product} ({price}) is outside reasonable range " \
                f"[{MIN_PRICE}, {MAX_PRICE}]"

    @settings(max_examples=20, deadline=5000)
    @given(st.integers(min_value=0, max_value=20))
    def test_property_no_extra_products(self, _iteration):
        """
        Additional Property: No Extra Products
        
        Verifies that the response contains ONLY the expected 5 products,
        no additional products.
        """
        response = client.get("/market-rates")
        
        assert response.status_code == 200
        data = response.json()
        rates = data["rates"]
        
        expected_products = {"Onion", "Potato", "Wheat", "Rice", "Tomato"}
        actual_products = set(rates.keys())
        
        # Check for extra products
        extra_products = actual_products - expected_products
        assert len(extra_products) == 0, \
            f"Response contains unexpected extra products: {extra_products}"

    @settings(max_examples=20, deadline=5000)
    @given(st.integers(min_value=0, max_value=20))
    def test_property_no_missing_products(self, _iteration):
        """
        Additional Property: No Missing Products
        
        Verifies that the response is not missing any of the expected products.
        """
        response = client.get("/market-rates")
        
        assert response.status_code == 200
        data = response.json()
        rates = data["rates"]
        
        expected_products = {"Onion", "Potato", "Wheat", "Rice", "Tomato"}
        actual_products = set(rates.keys())
        
        # Check for missing products
        missing_products = expected_products - actual_products
        assert len(missing_products) == 0, \
            f"Response is missing expected products: {missing_products}"

    @settings(max_examples=10, deadline=5000)
    @given(st.integers(min_value=0, max_value=10))
    def test_property_idempotency(self, _iteration):
        """
        Additional Property: Endpoint Idempotency Structure
        
        Verifies that multiple calls to the endpoint return the same structure
        (though prices may vary due to random variation).
        """
        # Make two consecutive calls
        response1 = client.get("/market-rates")
        response2 = client.get("/market-rates")
        
        assert response1.status_code == 200
        assert response2.status_code == 200
        
        data1 = response1.json()
        data2 = response2.json()
        
        # Both should have the same structure
        assert set(data1.keys()) == set(data2.keys()), \
            "Response structure should be consistent across calls"
        
        # Both should have the same products
        assert set(data1["rates"].keys()) == set(data2["rates"].keys()), \
            "Product list should be consistent across calls"
        
        # All products should be present in both
        expected_products = {"Onion", "Potato", "Wheat", "Rice", "Tomato"}
        assert set(data1["rates"].keys()) == expected_products
        assert set(data2["rates"].keys()) == expected_products
