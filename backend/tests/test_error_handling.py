"""
Unit tests for backend error handling

Task 2.6: Write unit tests for backend error handling
Requirements: 13.2

Tests cover:
- Invalid language codes validation
- Text length validation
- Missing parameters validation
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


class TestNegotiateErrorHandling:
    """Test suite for /negotiate endpoint error handling"""

    # ========================================================================
    # Invalid Language Code Tests
    # ========================================================================

    def test_invalid_source_language_code(self):
        """
        Test that invalid source language code returns validation error.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "fr",  # French not supported
                "target_lang": "hi",
            },
        )
        
        # Pydantic validation returns 422 for invalid enum values
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data
        
        # Error should mention the invalid field
        error_msg = str(data["detail"]).lower()
        assert "source_lang" in error_msg or "source" in error_msg

    def test_invalid_target_language_code(self):
        """
        Test that invalid target language code returns validation error.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
                "target_lang": "de",  # German not supported
            },
        )
        
        # Pydantic validation returns 422 for invalid enum values
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data
        
        # Error should mention the invalid field
        error_msg = str(data["detail"]).lower()
        assert "target_lang" in error_msg or "target" in error_msg

    def test_invalid_both_language_codes(self):
        """
        Test that both invalid language codes returns validation error.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "fr",  # French not supported
                "target_lang": "de",  # German not supported
            },
        )
        
        # Pydantic validation returns 422 for invalid enum values
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data

    def test_empty_source_language_code(self):
        """
        Test that empty source language code returns validation error.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "",  # Empty string
                "target_lang": "hi",
            },
        )
        
        # Pydantic validation returns 422 for invalid pattern
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data

    def test_empty_target_language_code(self):
        """
        Test that empty target language code returns validation error.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
                "target_lang": "",  # Empty string
            },
        )
        
        # Pydantic validation returns 422 for invalid pattern
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data


    # ========================================================================
    # Text Length Validation Tests
    # ========================================================================

    def test_text_length_exceeds_1000_characters(self):
        """
        Test that text longer than 1000 characters returns validation error.
        
        Requirement 13.2: Error handling for text length > 1000
        """
        # Create text with 1001 characters
        long_text = "a" * 1001
        
        response = client.post(
            "/negotiate",
            json={
                "text": long_text,
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        # Pydantic validation returns 422 for max_length violation
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data
        
        # Error should mention text or length
        error_msg = str(data["detail"]).lower()
        assert "text" in error_msg or "length" in error_msg or "1000" in error_msg

    def test_text_length_exactly_1000_characters(self):
        """
        Test that text with exactly 1000 characters is accepted.
        
        Requirement 13.2: Boundary test for text length
        """
        # Create text with exactly 1000 characters
        text_1000 = "a" * 1000
        
        response = client.post(
            "/negotiate",
            json={
                "text": text_1000,
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        # Should succeed with 200
        assert response.status_code == 200
        
        # Verify response structure
        data = response.json()
        assert "translated_text" in data
        assert "sentiment_score" in data
        assert "celebration_flag" in data

    def test_text_length_exactly_1001_characters(self):
        """
        Test that text with exactly 1001 characters is rejected.
        
        Requirement 13.2: Boundary test for text length
        """
        # Create text with exactly 1001 characters
        text_1001 = "a" * 1001
        
        response = client.post(
            "/negotiate",
            json={
                "text": text_1001,
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        # Should fail with 422
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data

    def test_empty_text(self):
        """
        Test that empty text returns validation error.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "",  # Empty string
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        # Pydantic validation returns 422 for min_length violation
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data


    # ========================================================================
    # Missing Parameters Tests
    # ========================================================================

    def test_missing_text_parameter(self):
        """
        Test that missing text parameter returns validation error.
        
        Requirement 13.2: Error handling for missing parameters
        """
        response = client.post(
            "/negotiate",
            json={
                # text is missing
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        # Pydantic validation returns 422 for missing required field
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data
        
        # Error should mention the missing field
        error_msg = str(data["detail"]).lower()
        assert "text" in error_msg or "field required" in error_msg

    def test_missing_source_lang_parameter(self):
        """
        Test that missing source_lang parameter returns validation error.
        
        Requirement 13.2: Error handling for missing parameters
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                # source_lang is missing
                "target_lang": "hi",
            },
        )
        
        # Pydantic validation returns 422 for missing required field
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data
        
        # Error should mention the missing field
        error_msg = str(data["detail"]).lower()
        assert "source_lang" in error_msg or "source" in error_msg or "field required" in error_msg

    def test_missing_target_lang_parameter(self):
        """
        Test that missing target_lang parameter returns validation error.
        
        Requirement 13.2: Error handling for missing parameters
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
                # target_lang is missing
            },
        )
        
        # Pydantic validation returns 422 for missing required field
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data
        
        # Error should mention the missing field
        error_msg = str(data["detail"]).lower()
        assert "target_lang" in error_msg or "target" in error_msg or "field required" in error_msg

    def test_missing_all_parameters(self):
        """
        Test that missing all parameters returns validation error.
        
        Requirement 13.2: Error handling for missing parameters
        """
        response = client.post(
            "/negotiate",
            json={},  # Empty request body
        )
        
        # Pydantic validation returns 422 for missing required fields
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data
        
        # Should have multiple errors (one for each missing field)
        assert isinstance(data["detail"], list)
        assert len(data["detail"]) >= 3  # At least 3 missing fields


    def test_null_text_parameter(self):
        """
        Test that null text parameter returns validation error.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": None,  # Null value
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        # Pydantic validation returns 422 for null value
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data

    def test_null_source_lang_parameter(self):
        """
        Test that null source_lang parameter returns validation error.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": None,  # Null value
                "target_lang": "hi",
            },
        )
        
        # Pydantic validation returns 422 for null value
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data

    def test_null_target_lang_parameter(self):
        """
        Test that null target_lang parameter returns validation error.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
                "target_lang": None,  # Null value
            },
        )
        
        # Pydantic validation returns 422 for null value
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data

    # ========================================================================
    # Additional Edge Cases
    # ========================================================================

    def test_wrong_parameter_types(self):
        """
        Test that wrong parameter types return validation error.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": 123,  # Should be string, not number
                "source_lang": "en",
                "target_lang": "hi",
            },
        )
        
        # Pydantic validation returns 422 for type mismatch
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data

    def test_extra_parameters_ignored(self):
        """
        Test that extra parameters are ignored (not causing errors).
        
        Requirement 13.2: Robust error handling
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "en",
                "target_lang": "hi",
                "extra_param": "should be ignored",  # Extra parameter
            },
        )
        
        # Should succeed with 200 (extra params ignored by default)
        assert response.status_code == 200
        
        # Verify response structure
        data = response.json()
        assert "translated_text" in data
        assert "sentiment_score" in data
        assert "celebration_flag" in data

    def test_case_sensitive_language_codes(self):
        """
        Test that language codes are case-sensitive.
        
        Requirement 13.2: Error handling for invalid inputs
        """
        response = client.post(
            "/negotiate",
            json={
                "text": "Hello",
                "source_lang": "EN",  # Uppercase, should fail
                "target_lang": "hi",
            },
        )
        
        # Pydantic validation returns 422 for pattern mismatch
        assert response.status_code == 422
        
        # Verify error response contains details
        data = response.json()
        assert "detail" in data
