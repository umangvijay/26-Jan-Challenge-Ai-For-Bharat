/**
 * Type definitions for Samanvay - Multilingual Mandi Platform
 */

// Language types
export type Language = 'hi' | 'en' | 'ta' | 'mr' | 'bn' | 'bh' | 'hr';

export const LANGUAGE_NAMES: Record<Language, string> = {
  hi: 'Hindi',
  en: 'English',
  ta: 'Tamil',
  mr: 'Marathi',
  bn: 'Bengali',
  bh: 'Bhojpuri',
  hr: 'Haryanvi',
};

export const LANGUAGE_CODES: Record<Language, string> = {
  hi: 'hi-IN',
  en: 'en-IN',
  ta: 'ta-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  bh: 'hi-IN', // Use Hindi voice for Bhojpuri
  hr: 'hi-IN', // Use Hindi voice for Haryanvi
};

// Product types
export type Product = 'Onion' | 'Potato' | 'Wheat' | 'Rice' | 'Tomato';

export const PRODUCT_ICONS: Record<Product, string> = {
  Onion: 'onion-icon',
  Potato: 'potato-icon',
  Wheat: 'wheat-icon',
  Rice: 'rice-icon',
  Tomato: 'tomato-icon',
};

// Role types
export type Role = 'farmer' | 'trader';

// Session configuration
export interface SessionConfig {
  role: Role;
  product: Product;
  quantity: number;
  myLanguage: Language;
  theirLanguage: Language;
}

// Message types
export interface Message {
  id: string;
  originalText: string;
  translatedText: string;
  sender: 'user' | 'other';
  timestamp: Date;
  sentimentScore?: number;
  isPlaying?: boolean; // TTS playback state
}

// API Request/Response types

export interface NegotiateRequest {
  text: string;
  source_lang: string;
  target_lang: string;
  current_product?: string;
  current_price?: number;
}

export interface NegotiateResponse {
  translated_text: string;
  sentiment_score: number;
  celebration_flag: boolean;
  ai_suggestion?: string;
}

export interface MarketRatesResponse {
  rates: Record<string, number>;
  timestamp: string;
}

// LocalStorage types

export interface CachedMarketRates {
  rates: Record<Product, number>;
  timestamp: number;
  expiresAt: number;
}

export interface SessionHistory {
  sessions: Array<{
    id: string;
    config: SessionConfig;
    messageCount: number;
    dealCompleted: boolean;
    timestamp: number;
  }>;
}

export interface OfflineQueue {
  messages: Array<{
    id: string;
    text: string;
    sourceLang: Language;
    targetLang: Language;
    timestamp: number;
  }>;
}
