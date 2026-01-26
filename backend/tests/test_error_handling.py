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

    def test_invalid_source_language_code(self):
        """Test that invalid source language code returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": "Hello", "source_lang": "fr", "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_invalid_target_language_code(self):
        """Test that invalid target language code returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": "Hello", "source_lang": "en", "target_lang": "de"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_text_length_exceeds_1000_characters(self):
        """Test that text longer than 1000 characters returns validation error."""
        long_text = "a" * 1001
        response = client.post(
            "/negotiate",
            json={"text": long_text, "source_lang": "en", "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_text_length_exactly_1000_characters(self):
        """Test that text with exactly 1000 characters is accepted."""
        text_1000 = "a" * 1000
        response = client.post(
            "/negotiate",
            json={"text": text_1000, "source_lang": "en", "target_lang": "hi"},
        )
        assert response.status_code == 200
        data = response.json()
        assert "translated_text" in data
        assert "sentiment_score" in data
        assert "celebration_flag" in data

    def test_empty_text(self):
        """Test that empty text returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": "", "source_lang": "en", "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_missing_text_parameter(self):
        """Test that missing text parameter returns validation error."""
        response = client.post(
            "/negotiate",
            json={"source_lang": "en", "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_missing_source_lang_parameter(self):
        """Test that missing source_lang parameter returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": "Hello", "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_missing_target_lang_parameter(self):
        """Test that missing target_lang parameter returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": "Hello", "source_lang": "en"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_missing_all_parameters(self):
        """Test that missing all parameters returns validation error."""
        response = client.post("/negotiate", json={})
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data
        assert isinstance(data["detail"], list)
        assert len(data["detail"]) >= 3

    def test_null_text_parameter(self):
        """Test that null text parameter returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": None, "source_lang": "en", "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_null_source_lang_parameter(self):
        """Test that null source_lang parameter returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": "Hello", "source_lang": None, "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_null_target_lang_parameter(self):
        """Test that null target_lang parameter returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": "Hello", "source_lang": "en", "target_lang": None},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_wrong_parameter_types(self):
        """Test that wrong parameter types return validation error."""
        response = client.post(
            "/negotiate",
            json={"text": 123, "source_lang": "en", "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_empty_source_language_code(self):
        """Test that empty source language code returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": "Hello", "source_lang": "", "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_empty_target_language_code(self):
        """Test that empty target language code returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": "Hello", "source_lang": "en", "target_lang": ""},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_case_sensitive_language_codes(self):
        """Test that language codes are case-sensitive."""
        response = client.post(
            "/negotiate",
            json={"text": "Hello", "source_lang": "EN", "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_text_length_exactly_1001_characters(self):
        """Test that text with exactly 1001 characters is rejected."""
        text_1001 = "a" * 1001
        response = client.post(
            "/negotiate",
            json={"text": text_1001, "source_lang": "en", "target_lang": "hi"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data

    def test_invalid_both_language_codes(self):
        """Test that both invalid language codes returns validation error."""
        response = client.post(
            "/negotiate",
            json={"text": "Hello", "source_lang": "fr", "target_lang": "de"},
        )
        assert response.status_code == 422
        data = response.json()
        assert "detail" in data
