"""
Tests for main FastAPI application
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root_endpoint():
    """Test the root endpoint returns correct response"""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "Samanvay API"
    assert data["version"] == "0.0.1"
    assert data["status"] == "running"


def test_health_endpoint():
    """Test the health check endpoint"""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"


def test_cors_headers():
    """Test that CORS headers are properly configured"""
    response = client.options(
        "/",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 200
    assert "access-control-allow-origin" in response.headers
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_request_logging_middleware():
    """Test that request logging middleware adds process time header"""
    response = client.get("/")
    assert response.status_code == 200
    # Check that the X-Process-Time header is added by the middleware
    assert "x-process-time" in response.headers
    # Verify it's a valid float value
    process_time = float(response.headers["x-process-time"])
    assert process_time >= 0


def test_cors_allows_credentials():
    """Test that CORS allows credentials"""
    response = client.options(
        "/",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert "access-control-allow-credentials" in response.headers
    assert response.headers["access-control-allow-credentials"] == "true"


def test_cors_allows_all_methods():
    """Test that CORS allows all HTTP methods"""
    response = client.options(
        "/",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert "access-control-allow-methods" in response.headers
    # Should allow all methods (*)
    allowed_methods = response.headers["access-control-allow-methods"]
    assert "POST" in allowed_methods or "*" in allowed_methods


def test_cors_rejects_other_origins():
    """Test that CORS rejects requests from non-whitelisted origins"""
    response = client.get(
        "/",
        headers={
            "Origin": "http://malicious-site.com",
        },
    )
    # The request should succeed but CORS headers should not include the malicious origin
    assert response.status_code == 200
    if "access-control-allow-origin" in response.headers:
        assert response.headers["access-control-allow-origin"] != "http://malicious-site.com"


def test_market_rates_endpoint():
    """Test the GET /market-rates endpoint returns correct structure"""
    response = client.get("/market-rates")
    assert response.status_code == 200
    
    data = response.json()
    
    # Verify response structure
    assert "rates" in data, "Response missing 'rates' field"
    assert "timestamp" in data, "Response missing 'timestamp' field"
    
    # Verify rates is a dictionary
    assert isinstance(data["rates"], dict), "Rates should be a dictionary"
    
    # Verify all 5 products are present
    expected_products = ["Onion", "Potato", "Wheat", "Rice", "Tomato"]
    rates = data["rates"]
    
    for product in expected_products:
        assert product in rates, f"Missing product: {product}"
        price = rates[product]
        assert isinstance(price, (int, float)), f"{product} price should be numeric"
        assert price > 0, f"{product} price should be positive"


def test_market_rates_all_products_present():
    """Test that all 5 required products are in the response"""
    response = client.get("/market-rates")
    assert response.status_code == 200
    
    rates = response.json()["rates"]
    expected_products = {"Onion", "Potato", "Wheat", "Rice", "Tomato"}
    actual_products = set(rates.keys())
    
    assert expected_products == actual_products, \
        f"Expected products {expected_products}, got {actual_products}"


def test_market_rates_price_types():
    """Test that all prices are numeric (float or int)"""
    response = client.get("/market-rates")
    assert response.status_code == 200
    
    rates = response.json()["rates"]
    
    for product, price in rates.items():
        assert isinstance(price, (int, float)), \
            f"Price for {product} should be numeric, got {type(price)}"


def test_market_rates_positive_prices():
    """Test that all prices are positive"""
    response = client.get("/market-rates")
    assert response.status_code == 200
    
    rates = response.json()["rates"]
    
    for product, price in rates.items():
        assert price > 0, f"Price for {product} should be positive, got {price}"


def test_market_rates_timestamp_format():
    """Test that timestamp is in valid ISO format"""
    from datetime import datetime
    
    response = client.get("/market-rates")
    assert response.status_code == 200
    
    timestamp_str = response.json()["timestamp"]
    
    # Verify timestamp can be parsed
    try:
        timestamp = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
        assert timestamp is not None
    except ValueError as e:
        pytest.fail(f"Invalid timestamp format: {timestamp_str}, error: {e}")


def test_market_rates_price_variation():
    """Test that prices have small random variation (±5%)"""
    # Make multiple requests and check that prices vary
    prices_by_product = {}
    
    for _ in range(10):
        response = client.get("/market-rates")
        rates = response.json()["rates"]
        
        for product, price in rates.items():
            if product not in prices_by_product:
                prices_by_product[product] = []
            prices_by_product[product].append(price)
    
    # Check that at least some products show variation
    has_variation = False
    for product, prices in prices_by_product.items():
        min_price = min(prices)
        max_price = max(prices)
        if min_price != max_price:
            has_variation = True
            # Verify variation is within ±5% of base price
            variation_percent = ((max_price - min_price) / min_price) * 100
            # Allow slightly more than 5% due to rounding and multiple samples
            assert variation_percent <= 12, \
                f"{product} variation {variation_percent:.1f}% exceeds expected range"
    
    assert has_variation, "Expected some price variation across multiple requests"


def test_market_rates_response_time():
    """Test that market rates endpoint responds within 1 second (Requirement 10.4)"""
    import time
    
    start_time = time.time()
    response = client.get("/market-rates")
    end_time = time.time()
    
    assert response.status_code == 200
    
    response_time = end_time - start_time
    assert response_time < 1.0, \
        f"Response time {response_time:.3f}s exceeds 1 second requirement"
