"""
Translation service with mock translation and sentiment analysis
"""

import logging
from typing import Tuple

logger = logging.getLogger(__name__)

# Supported languages
SUPPORTED_LANGUAGES = {"hi", "en", "ta", "mr", "bn"}

# Mock translation dictionary with keyword mappings
# Format: {source_target: {source_text: target_text}}
MOCK_TRANSLATIONS = {
    # Hindi to English
    "hi_en": {
        "नमस्ते": "Hello",
        "कितना": "How much",
        "डील पक्की": "Deal confirmed",
        "ठीक है": "Okay",
        "हाँ": "Yes",
        "नहीं": "No",
        "धन्यवाद": "Thank you",
        "कीमत": "Price",
        "प्याज": "Onion",
        "आलू": "Potato",
        "गेहूं": "Wheat",
        "चावल": "Rice",
        "टमाटर": "Tomato",
        "किलो": "Kg",
        "इससे कम नहीं होगा": "Can't go lower",
        "थोड़ा और बढ़ाओ": "Increase a bit",
    },
    # English to Hindi
    "en_hi": {
        "hello": "नमस्ते",
        "how much": "कितना",
        "deal confirmed": "डील पक्की",
        "okay": "ठीक है",
        "yes": "हाँ",
        "no": "नहीं",
        "thank you": "धन्यवाद",
        "price": "कीमत",
        "onion": "प्याज",
        "potato": "आलू",
        "wheat": "गेहूं",
        "rice": "चावल",
        "tomato": "टमाटर",
        "kg": "किलो",
        "can't go lower": "इससे कम नहीं होगा",
        "increase a bit": "थोड़ा और बढ़ाओ",
        "deal": "डील",
        "done": "हो गया",
        "agreed": "सहमत",
        "pakki": "पक्की",
    },
    # Tamil to English
    "ta_en": {
        "வணக்கம்": "Hello",
        "எவ்வளவு": "How much",
        "ஒப்பந்தம் உறுதி": "Deal confirmed",
        "சரி": "Okay",
        "ஆம்": "Yes",
        "இல்லை": "No",
        "நன்றி": "Thank you",
    },
    # English to Tamil
    "en_ta": {
        "hello": "வணக்கம்",
        "how much": "எவ்வளவு",
        "deal confirmed": "ஒப்பந்தம் உறுதி",
        "okay": "சரி",
        "yes": "ஆம்",
        "no": "இல்லை",
        "thank you": "நன்றி",
        "deal": "ஒப்பந்தம்",
        "done": "முடிந்தது",
        "agreed": "ஒப்புக்கொண்டது",
    },
    # Marathi to English
    "mr_en": {
        "नमस्कार": "Hello",
        "किती": "How much",
        "करार पक्का": "Deal confirmed",
        "ठीक आहे": "Okay",
        "होय": "Yes",
        "नाही": "No",
        "धन्यवाद": "Thank you",
    },
    # English to Marathi
    "en_mr": {
        "hello": "नमस्कार",
        "how much": "किती",
        "deal confirmed": "करार पक्का",
        "okay": "ठीक आहे",
        "yes": "होय",
        "no": "नाही",
        "thank you": "धन्यवाद",
        "deal": "करार",
        "done": "झाले",
        "agreed": "मान्य",
        "pakki": "पक्का",
    },
    # Bengali to English
    "bn_en": {
        "নমস্কার": "Hello",
        "কত": "How much",
        "চুক্তি নিশ্চিত": "Deal confirmed",
        "ঠিক আছে": "Okay",
        "হ্যাঁ": "Yes",
        "না": "No",
        "ধন্যবাদ": "Thank you",
    },
    # English to Bengali
    "en_bn": {
        "hello": "নমস্কার",
        "how much": "কত",
        "deal confirmed": "চুক্তি নিশ্চিত",
        "okay": "ঠিক আছে",
        "yes": "হ্যাঁ",
        "no": "না",
        "thank you": "ধন্যবাদ",
        "deal": "চুক্তি",
        "done": "সম্পন্ন",
        "agreed": "সম্মত",
    },
}

# Keywords that trigger celebration
CELEBRATION_KEYWORDS = {"deal", "done", "agreed", "pakki", "पक्की", "पक्का"}


def translate_text(text: str, source_lang: str, target_lang: str) -> str:
    """
    Translate text from source language to target language using mock translation.
    
    For hackathon purposes, this uses a simple keyword mapping approach.
    In production, this would integrate with a real translation API.
    
    Args:
        text: Text to translate
        source_lang: Source language code (hi, en, ta, mr, bn)
        target_lang: Target language code (hi, en, ta, mr, bn)
    
    Returns:
        Translated text
    """
    # If source and target are the same, return original text
    if source_lang == target_lang:
        return text
    
    # Get translation dictionary for this language pair
    translation_key = f"{source_lang}_{target_lang}"
    translations = MOCK_TRANSLATIONS.get(translation_key, {})
    
    # Try exact match first (case-insensitive)
    text_lower = text.lower().strip()
    if text_lower in translations:
        return translations[text_lower]
    
    # Try word-by-word translation for phrases
    words = text.split()
    translated_words = []
    
    for word in words:
        word_lower = word.lower().strip(".,!?")
        if word_lower in translations:
            translated_words.append(translations[word_lower])
        else:
            # Keep original word if no translation found
            translated_words.append(word)
    
    translated_text = " ".join(translated_words)
    
    # If no translation was found, return a placeholder
    if translated_text == text:
        logger.warning(
            f"No translation found for '{text}' ({source_lang} -> {target_lang})"
        )
        return f"[{text}]"
    
    return translated_text


def analyze_sentiment(text: str) -> float:
    """
    Analyze sentiment of text using simple keyword detection.
    
    For hackathon purposes, this uses basic positive/negative keyword matching.
    In production, this would use a proper sentiment analysis model.
    
    Args:
        text: Text to analyze
    
    Returns:
        Sentiment score between -1.0 (negative) and 1.0 (positive)
    """
    text_lower = text.lower()
    
    # Positive keywords
    positive_keywords = {
        "deal", "done", "agreed", "pakki", "yes", "okay", "good", "great",
        "excellent", "perfect", "confirm", "accept", "हाँ", "ठीक", "पक्की",
        "पक्का", "ஆம்", "सहमत", "होय", "मान्य", "হ্যাঁ"
    }
    
    # Negative keywords
    negative_keywords = {
        "no", "not", "never", "can't", "won't", "bad", "poor", "reject",
        "refuse", "नहीं", "না", "இல்லை"
    }
    
    # Count keyword matches
    positive_count = sum(1 for keyword in positive_keywords if keyword in text_lower)
    negative_count = sum(1 for keyword in negative_keywords if keyword in text_lower)
    
    # Calculate sentiment score
    total_count = positive_count + negative_count
    if total_count == 0:
        return 0.0  # Neutral
    
    sentiment = (positive_count - negative_count) / total_count
    
    # Clamp to [-1.0, 1.0]
    return max(-1.0, min(1.0, sentiment))


def check_celebration(text: str) -> bool:
    """
    Check if text contains celebration keywords.
    
    Args:
        text: Text to check
    
    Returns:
        True if text contains celebration keywords, False otherwise
    """
    text_lower = text.lower()
    
    # Check for celebration keywords
    for keyword in CELEBRATION_KEYWORDS:
        if keyword in text_lower:
            logger.info(f"Celebration keyword detected: '{keyword}' in '{text}'")
            return True
    
    return False


def process_negotiation(
    text: str, source_lang: str, target_lang: str
) -> Tuple[str, float, bool]:
    """
    Process negotiation text: translate, analyze sentiment, check for celebration.
    
    Args:
        text: Text to process
        source_lang: Source language code
        target_lang: Target language code
    
    Returns:
        Tuple of (translated_text, sentiment_score, celebration_flag)
    """
    # Translate text
    translated_text = translate_text(text, source_lang, target_lang)
    
    # Analyze sentiment
    sentiment_score = analyze_sentiment(text)
    
    # Check for celebration
    celebration_flag = check_celebration(text)
    
    logger.info(
        f"Processed negotiation: '{text}' -> '{translated_text}' "
        f"(sentiment: {sentiment_score:.2f}, celebration: {celebration_flag})"
    )
    
    return translated_text, sentiment_score, celebration_flag
