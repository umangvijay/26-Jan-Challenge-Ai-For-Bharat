"""
Tests for /negotiate endpoint
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


class TestNegotiateEndpoint:
    """Test suite for POST /negotiate endpoint"""

    def test_negotiate_basic_translation(self):
        """Test basic translation from English to Hindi"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        
        # Check response structure
        assert "translated_text" in data
        assert "sentiment_score" in data
        assert "celebration_flag" in data
        
        # Check translation
        assert data["translated_text"] == "Namaste! Kya bhav chahiye?"
        assert isinstance(data["sentiment_score"], float)
        assert isinstance(data["celebration_flag"], bool)

    def test_negotiate_response_structure(self):
        """Test that response has correct structure (Property 20)"""
        response = client.post(
            "/negotiate",
            json={
                "text": "How much",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        
        # Verify all required fields are present
        assert "translated_text" in data
        assert "sentiment_score" in data
        assert "celebration_flag" in data
        
        # Verify data types
        assert isinstance(data["translated_text"], str)
        assert isinstance(data["sentiment_score"], float)
        assert isinstance(data["celebration_flag"], bool)
        
        # Verify sentiment score range
        assert -1.0 <= data["sentiment_score"] <= 1.0

    def test_negotiate_celebration_keyword_deal(self):
        """Test celebration flag with 'Deal' keyword (Property 21)"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Deal confirmed",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["celebration_flag"] is True

    def test_negotiate_celebration_keyword_done(self):
        """Test celebration flag with 'Done' keyword (Property 21)"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Done with the negotiation",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["celebration_flag"] is True

    def test_negotiate_celebration_keyword_agreed(self):
        """Test celebration flag with 'Agreed' keyword (Property 21)"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Agreed on the price",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["celebration_flag"] is True

    def test_negotiate_celebration_keyword_pakki(self):
        """Test celebration flag with 'Pakki' keyword (Property 21)"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Deal Pakki!",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["celebration_flag"] is True

    def test_negotiate_celebration_case_insensitive(self):
        """Test celebration flag is case-insensitive"""
        test_cases = ["DEAL", "deal", "Deal", "DeAl"]
        
        for text in test_cases:
            response = client.post(
                "/negotiate",
                json={
                    "text": text,
                    "source_lang": "en",
                    "target_lang": "hi",
                },
            )
            
            assert response.status_code == 200
            data = response.json()
            assert data["celebration_flag"] is True, f"Failed for: {text}"

    def test_negotiate_no_celebration_without_keywords(self):
        """Test celebration flag is false without keywords"""
        response = client.post(
            "/negotiate",
            json={
                "text": "How much for the onions?",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["celebration_flag"] is False

    def test_negotiate_sentiment_positive(self):
        """Test sentiment analysis for positive text"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Yes, deal confirmed!",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["sentiment_score"] > 0.0

    def test_negotiate_sentiment_negative(self):
        """Test sentiment analysis for negative text"""
        response = client.post(
            "/negotiate",
            json={
                "text": "No, I can't accept this",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["sentiment_score"] < 0.0

    def test_negotiate_sentiment_neutral(self):
        """Test sentiment analysis for neutral text"""
        response = client.post(
            "/negotiate",
            json={
                "text": "The price is 50 rupees",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["sentiment_score"] == 0.0

    def test_negotiate_invalid_source_language(self):
        """Test validation for invalid source language"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "fr",  # French not supported
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 422  # Validation error

    def test_negotiate_invalid_target_language(self):
        """Test validation for invalid target language"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
                "target_lang": "de",  # German not supported
            },
        )
        
        assert response.status_code == 422  # Validation error

    def test_negotiate_text_too_long(self):
        """Test validation for text exceeding 1000 characters"""
        long_text = "a" * 1001
        response = client.post(
            "/negotiate",
            json={
                "text": long_text,
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 422  # Validation error

    def test_negotiate_empty_text(self):
        """Test validation for empty text"""
        response = client.post(
            "/negotiate",
            json={
                "text": "",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 422  # Validation error

    def test_negotiate_missing_text(self):
        """Test validation for missing text field"""
        response = client.post(
            "/negotiate",
            json={
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 422  # Validation error

    def test_negotiate_missing_source_lang(self):
        """Test validation for missing source_lang field"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 422  # Validation error

    def test_negotiate_missing_target_lang(self):
        """Test validation for missing target_lang field"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
            },
        )
        
        assert response.status_code == 422  # Validation error

    def test_negotiate_all_supported_languages(self):
        """Test translation works for all supported language pairs"""
        languages = ["hi", "en", "ta", "mr", "bn"]
        
        for source in languages:
            for target in languages:
                if source != target:
                    response = client.post(
                        "/negotiate",
                        json={
                            "text": "Hello",
                            "source_lang": source,
                            "target_lang": target,
                        },
                    )
                    
                    assert response.status_code == 200
                    data = response.json()
                    assert "translated_text" in data

    def test_negotiate_same_source_target_language(self):
        """Test translation when source and target are the same"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
                "target_lang": "en",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        # Should return contextual response even when languages are the same
        assert data["translated_text"] == "Hello! What price do you want?"

    def test_negotiate_hindi_to_english(self):
        """Test Hindi to English translation"""
        response = client.post(
            "/negotiate",
            json={
                "text": "नमस्ते",
                "source_lang": "hi",
                "target_lang": "en",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["translated_text"] == "Hello! What price do you want?"

    def test_negotiate_smart_reply_phrases(self):
        """Test translation of smart reply phrases"""
        phrases = [
            ("Can't go lower", "en", "hi"),
            ("Increase a bit", "en", "hi"),
            ("Deal confirmed", "en", "hi"),
        ]
        
        for text, source, target in phrases:
            response = client.post(
                "/negotiate",
                json={
                    "text": text,
                    "source_lang": source,
                    "target_lang": target,
                },
            )
            
            assert response.status_code == 200
            data = response.json()
            assert data["translated_text"] != text  # Should be translated

    def test_negotiate_product_names(self):
        """Test translation of product names"""
        products = ["Onion", "Potato", "Wheat", "Rice", "Tomato"]
        
        for product in products:
            response = client.post(
                "/negotiate",
                json={
                    "text": product,
                    "source_lang": "en",
                    "target_lang": "hi",
                },
            )
            
            assert response.status_code == 200
            data = response.json()
            assert "translated_text" in data

    def test_negotiate_response_time(self):
        """Test that response time is within acceptable limits"""
        import time
        
        start_time = time.time()
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello, how much for the onions?",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        end_time = time.time()
        
        assert response.status_code == 200
        
        # Response should be within 2 seconds (Requirement 9.5)
        response_time = end_time - start_time
        assert response_time < 2.0, f"Response took {response_time:.3f}s"

    def test_negotiate_process_time_header(self):
        """Test that X-Process-Time header is present"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        assert "X-Process-Time" in response.headers
        
        # Verify it's a valid float
        process_time = float(response.headers["X-Process-Time"])
        assert process_time >= 0  # Can be 0 for very fast responses

    def test_negotiate_cors_headers(self):
        """Test that CORS headers are present"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
                "target_lang": "hi",
            },
            headers={"Origin": "http://localhost:5173"},
        )
        
        assert response.status_code == 200
        # CORS headers should be present
        assert "access-control-allow-origin" in response.headers

    def test_negotiate_multiple_celebration_keywords(self):
        """Test text with multiple celebration keywords"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Deal done and agreed!",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["celebration_flag"] is True
        # Should have high positive sentiment
        assert data["sentiment_score"] > 0.5

    def test_negotiate_celebration_in_middle_of_text(self):
        """Test celebration keyword in middle of longer text"""
        response = client.post(
            "/negotiate",
            json={
                "text": "I think we have a deal here, let's proceed",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["celebration_flag"] is True

    def test_negotiate_special_characters(self):
        """Test text with special characters"""
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello! How much?",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "translated_text" in data

    def test_negotiate_numbers_in_text(self):
        """Test text with numbers"""
        response = client.post(
            "/negotiate",
            json={
                "text": "The price is 50 rupees per kg",
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "translated_text" in data


# ============================================================================
# Property-Based Tests using Hypothesis
# ============================================================================

from hypothesis import given, strategies as st, settings


class TestNegotiatePropertyBased:
    """Property-based tests for /negotiate endpoint using Hypothesis"""

    @given(
        text=st.text(min_size=1, max_size=1000, alphabet=st.characters(
            blacklist_categories=('Cs', 'Cc')  # Exclude surrogates and control chars
        )),
        source_lang=st.sampled_from(["hi", "en", "ta", "mr", "bn"]),
        target_lang=st.sampled_from(["hi", "en", "ta", "mr", "bn"])
    )
    @settings(max_examples=100, deadline=5000)
    def test_property_20_backend_negotiate_response_structure(
        self, text, source_lang, target_lang
    ):
        """
        Property 20: Backend Negotiate Response Structure
        
        **Validates: Requirements 9.3**
        
        For any POST request to /negotiate with valid parameters, the response 
        should contain required fields: translated_text (string), 
        sentiment_score (float), celebration_flag (boolean), and optionally
        ai_suggestion (string or null).
        """
        response = client.post(
            "/negotiate",
            json={
                "text": text,
                "source_lang": source_lang,
                "target_lang": target_lang,
            },
        )
        
        # Should always return 200 for valid inputs
        assert response.status_code == 200, f"Failed for text: {text[:50]}..."
        
        data = response.json()
        
        # Verify required fields are present
        required_fields = {
            "translated_text",
            "sentiment_score",
            "celebration_flag",
        }
        assert required_fields.issubset(set(data.keys())), \
            f"Response missing required fields. Expected {required_fields}, got {data.keys()}"
        
        # Verify optional fields
        optional_fields = {"ai_suggestion"}
        all_valid_fields = required_fields | optional_fields
        assert set(data.keys()).issubset(all_valid_fields), \
            f"Response has unexpected fields: {set(data.keys()) - all_valid_fields}"
        
        # Verify data types
        assert isinstance(data["translated_text"], str), \
            f"translated_text should be string, got {type(data['translated_text'])}"
        assert isinstance(data["sentiment_score"], (float, int)), \
            f"sentiment_score should be float, got {type(data['sentiment_score'])}"
        assert isinstance(data["celebration_flag"], bool), \
            f"celebration_flag should be bool, got {type(data['celebration_flag'])}"
        
        # Verify ai_suggestion type if present
        if "ai_suggestion" in data:
            assert data["ai_suggestion"] is None or isinstance(data["ai_suggestion"], str), \
                f"ai_suggestion should be string or null, got {type(data['ai_suggestion'])}"
        
        # Verify sentiment score range
        assert -1.0 <= data["sentiment_score"] <= 1.0, \
            f"sentiment_score {data['sentiment_score']} out of range [-1.0, 1.0]"

    @given(
        keyword=st.sampled_from(["Deal", "Done", "Agreed", "Pakki", "पक्की", "पक्का"]),
        prefix=st.text(max_size=50, alphabet=st.characters(
            blacklist_categories=('Cs', 'Cc')
        )),
        suffix=st.text(max_size=50, alphabet=st.characters(
            blacklist_categories=('Cs', 'Cc')
        )),
        source_lang=st.sampled_from(["hi", "en", "ta", "mr", "bn"]),
        target_lang=st.sampled_from(["hi", "en", "ta", "mr", "bn"])
    )
    @settings(max_examples=100, deadline=5000)
    def test_property_21_celebration_flag_keyword_detection(
        self, keyword, prefix, suffix, source_lang, target_lang
    ):
        """
        Property 21: Celebration Flag Keyword Detection
        
        **Validates: Requirements 9.4**
        
        For any text input to /negotiate endpoint, if the text contains any of 
        the keywords "Deal", "Done", "Agreed", or "Pakki" (case-insensitive), 
        the celebration_flag in the response should be true.
        """
        # Construct text with keyword embedded
        text = f"{prefix} {keyword} {suffix}".strip()
        
        # Ensure text is within length limits
        if len(text) > 1000:
            text = text[:1000]
        
        # Skip empty text
        if not text:
            text = keyword
        
        response = client.post(
            "/negotiate",
            json={
                "text": text,
                "source_lang": source_lang,
                "target_lang": target_lang,
            },
        )
        
        assert response.status_code == 200, \
            f"Failed for text with keyword '{keyword}': {text[:50]}..."
        
        data = response.json()
        
        # Celebration flag should be true when keyword is present
        assert data["celebration_flag"] is True, \
            f"celebration_flag should be True for text containing '{keyword}': {text[:100]}"

    @given(
        text=st.text(min_size=1, max_size=1000, alphabet=st.characters(
            blacklist_categories=('Cs', 'Cc')
        )).filter(
            lambda t: not any(
                keyword.lower() in t.lower() 
                for keyword in ["deal", "done", "agreed", "pakki", "पक्की", "पक्का"]
            )
        ),
        source_lang=st.sampled_from(["hi", "en", "ta", "mr", "bn"]),
        target_lang=st.sampled_from(["hi", "en", "ta", "mr", "bn"])
    )
    @settings(max_examples=100, deadline=5000)
    def test_property_21_celebration_flag_no_keywords(
        self, text, source_lang, target_lang
    ):
        """
        Property 21 (Inverse): Celebration Flag Should Be False Without Keywords
        
        **Validates: Requirements 9.4**
        
        For any text input to /negotiate endpoint that does NOT contain 
        celebration keywords, the celebration_flag should be false.
        """
        response = client.post(
            "/negotiate",
            json={
                "text": text,
                "source_lang": source_lang,
                "target_lang": target_lang,
            },
        )
        
        assert response.status_code == 200, \
            f"Failed for text without keywords: {text[:50]}..."
        
        data = response.json()
        
        # Celebration flag should be false when no keywords present
        assert data["celebration_flag"] is False, \
            f"celebration_flag should be False for text without keywords: {text[:100]}"

    @given(
        keyword=st.sampled_from(["Deal", "Done", "Agreed", "Pakki"]),
        case_transform=st.sampled_from([
            str.upper, str.lower, str.title, 
            lambda s: s.upper() if len(s) > 0 else s,  # First char upper
            lambda s: s.lower() if len(s) > 0 else s,  # First char lower
        ]),
        source_lang=st.sampled_from(["hi", "en", "ta", "mr", "bn"]),
        target_lang=st.sampled_from(["hi", "en", "ta", "mr", "bn"])
    )
    @settings(max_examples=50, deadline=5000)
    def test_property_21_celebration_flag_case_insensitive(
        self, keyword, case_transform, source_lang, target_lang
    ):
        """
        Property 21 (Case Insensitivity): Celebration Keywords Are Case-Insensitive
        
        **Validates: Requirements 9.4**
        
        Celebration keywords should be detected regardless of case variations.
        """
        text = case_transform(keyword)
        
        response = client.post(
            "/negotiate",
            json={
                "text": text,
                "source_lang": source_lang,
                "target_lang": target_lang,
            },
        )
        
        assert response.status_code == 200, \
            f"Failed for case variant '{text}' of keyword '{keyword}'"
        
        data = response.json()
        
        # Celebration flag should be true regardless of case
        assert data["celebration_flag"] is True, \
            f"celebration_flag should be True for case variant '{text}' of '{keyword}'"
