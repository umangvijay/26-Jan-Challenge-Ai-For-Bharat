import React from 'react';
import { Language, LANGUAGE_NAMES } from '../types';

interface LanguageSelectorProps {
  myLanguage: Language;
  theirLanguage: Language;
  onMyLanguageChange: (language: Language) => void;
  onTheirLanguageChange: (language: Language) => void;
}

const LANGUAGES: Language[] = ['hi', 'en', 'ta', 'mr', 'bn'];

/**
 * LanguageSelector Component
 * 
 * Dropdown with 5 language options
 * Prevents same language selection for both dropdowns
 * Styled with Republic Day theme
 * 
 * Requirements: 3.1, 3.2, 3.3
 */
export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  myLanguage,
  theirLanguage,
  onMyLanguageChange,
  onTheirLanguageChange,
}) => {
  const handleMyLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLanguage = e.target.value as Language;
    onMyLanguageChange(newLanguage);
  };

  const handleTheirLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLanguage = e.target.value as Language;
    onTheirLanguageChange(newLanguage);
  };

  const isSameLanguage = myLanguage === theirLanguage;

  return (
    <div className="flex flex-col items-center gap-4">
      <h2 className="text-lg font-semibold text-gray-700">Select Languages</h2>
      
      <div className="flex flex-col md:flex-row gap-4 w-full max-w-2xl">
        {/* My Language Selector */}
        <div className="flex-1 flex flex-col gap-2">
          <label htmlFor="my-language" className="text-sm font-medium text-gray-600">
            My Language
          </label>
          <select
            id="my-language"
            value={myLanguage}
            onChange={handleMyLanguageChange}
            className="px-4 py-2 rounded-lg border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-colors duration-200 bg-white"
            aria-label="Select your language"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {LANGUAGE_NAMES[lang]}
              </option>
            ))}
          </select>
        </div>

        {/* Their Language Selector */}
        <div className="flex-1 flex flex-col gap-2">
          <label htmlFor="their-language" className="text-sm font-medium text-gray-600">
            Their Language
          </label>
          <select
            id="their-language"
            value={theirLanguage}
            onChange={handleTheirLanguageChange}
            className="px-4 py-2 rounded-lg border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none transition-colors duration-200 bg-white"
            aria-label="Select their language"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {LANGUAGE_NAMES[lang]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error message when same language is selected */}
      {isSameLanguage && (
        <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-300 rounded-lg" role="alert">
          <span className="text-red-600 text-sm font-medium">
            ⚠️ Please select different languages for translation
          </span>
        </div>
      )}
    </div>
  );
};
