"""
Samanvay Backend API
FastAPI application for multilingual mandi platform
"""

import logging
import time
from datetime import datetime
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from app.models import NegotiateRequest, NegotiateResponse, MarketRatesResponse

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Samanvay API",
    description="Multilingual Mandi Platform Backend",
    version="0.0.1",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    """Log all incoming requests with timing information"""
    start_time = time.time()
    
    # Log request
    logger.info(f"Request: {request.method} {request.url.path}")
    
    # Process request
    response = await call_next(request)
    
    # Calculate processing time
    process_time = time.time() - start_time
    
    # Log response
    logger.info(
        f"Response: {request.method} {request.url.path} "
        f"Status: {response.status_code} "
        f"Duration: {process_time:.3f}s"
    )
    
    # Add custom header with processing time
    response.headers["X-Process-Time"] = str(process_time)
    
    return response


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Samanvay API",
        "version": "0.0.1",
        "status": "running",
    }


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.post("/negotiate", response_model=NegotiateResponse)
async def negotiate(request: NegotiateRequest) -> NegotiateResponse:
    """
    Negotiate endpoint for translation and sentiment analysis.
    
    Accepts text in source language and returns:
    - Translated text in target language
    - Sentiment score (-1.0 to 1.0)
    - Celebration flag (true if deal keywords detected)
    - AI suggestion (optional price coaching)
    
    Requirements: 9.1, 9.2, 9.3, 9.4
    """
    from app.services.translation import process_negotiation, generate_ai_suggestion
    from app.services.market_rates import get_market_rates
    
    logger.info(
        f"Negotiation request: '{request.text}' "
        f"({request.source_lang} -> {request.target_lang})"
    )
    
    # Process the negotiation
    translated_text, sentiment_score, celebration_flag = process_negotiation(
        request.text, request.source_lang, request.target_lang
    )
    
    # Generate AI Price Coach suggestion if product and price provided
    ai_suggestion = None
    if request.current_product and request.current_price is not None:
        market_rates = get_market_rates()
        ai_suggestion = generate_ai_suggestion(
            request.current_product,
            request.current_price,
            market_rates
        )
    
    # Create response
    response = NegotiateResponse(
        translated_text=translated_text,
        sentiment_score=sentiment_score,
        celebration_flag=celebration_flag,
        ai_suggestion=ai_suggestion,
    )
    
    logger.info(
        f"Negotiation response: '{translated_text}' "
        f"(sentiment: {sentiment_score:.2f}, celebration: {celebration_flag}, "
        f"ai_suggestion: {ai_suggestion})"
    )
    
    return response


@app.get("/market-rates", response_model=MarketRatesResponse)
async def market_rates() -> MarketRatesResponse:
    """
    Market rates endpoint for agricultural products.
    
    Returns current market rates for all 5 products:
    - Onion
    - Potato
    - Wheat
    - Rice
    - Tomato
    
    Prices include small random variation (±5%) for realism.
    
    Requirements: 10.1, 10.2, 10.3
    """
    from app.services.market_rates import get_market_rates
    
    logger.info("Market rates request")
    
    # Get current market rates
    rates = get_market_rates()
    
    # Create response with timestamp
    response = MarketRatesResponse(
        rates=rates,
        timestamp=datetime.now(),
    )
    
    logger.info(f"Market rates response: {rates}")
    
    return response
