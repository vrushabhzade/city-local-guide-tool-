import React, { useState } from 'react';
import { Language, FormalityLevel, PhraseCategory } from '../../types';
import './TranslationInput.css';

interface TranslationInputProps {
  onTranslate: (params: {
    text: string;
    sourceLanguage: Language;
    targetLanguage: Language;
    formalityLevel?: FormalityLevel;
    category?: PhraseCategory;
  }) => void;
  isLoading?: boolean;
  className?: string;
}

const TranslationInput: React.FC<TranslationInputProps> = ({ 
  onTranslate, 
  isLoading = false, 
  className = '' 
}) => {
  const [text, setText] = useState<string>('');
  const [sourceLanguage, setSourceLanguage] = useState<Language>('english');
  const [targetLanguage, setTargetLanguage] = useState<Language>('marathi');
  const [formalityLevel, setFormalityLevel] = useState<FormalityLevel>('casual');
  const [category, setCategory] = useState<PhraseCategory>('social');

  const languages: { value: Language; label: string; flag: string }[] = [
    { value: 'english', label: 'English', flag: '🇺🇸' },
    { value: 'marathi', label: 'Marathi', flag: '🇮🇳' },
    { value: 'hindi', label: 'Hindi', flag: '🇮🇳' }
  ];

  const formalityLevels: { value: FormalityLevel; label: string; icon: string }[] = [
    { value: 'formal', label: 'Formal', icon: '🎩' },
    { value: 'casual', label: 'Casual', icon: '👋' },
    { value: 'friendly', label: 'Friendly', icon: '😊' }
  ];

  const categories: { value: PhraseCategory; label: string; icon: string }[] = [
    { value: 'greeting', label: 'Greetings', icon: '👋' },
    { value: 'market', label: 'Market', icon: '🛒' },
    { value: 'food', label: 'Food', icon: '🍛' },
    { value: 'transport', label: 'Transport', icon: '🚗' },
    { value: 'social', label: 'Social', icon: '👥' },
    { value: 'emergency', label: 'Emergency', icon: '🚨' },
    { value: 'directions', label: 'Directions', icon: '🗺️' },
    { value: 'accommodation', label: 'Hotels', icon: '🏨' },
    { value: 'shopping', label: 'Shopping', icon: '🛍️' },
    { value: 'cultural', label: 'Cultural', icon: '🎭' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onTranslate({
        text: text.trim(),
        sourceLanguage,
        targetLanguage,
        formalityLevel,
        category
      });
    }
  };

  const handleSwapLanguages = () => {
    if (sourceLanguage !== 'english' && targetLanguage !== 'english') {
      // If neither is English, swap them
      setSourceLanguage(targetLanguage);
      setTargetLanguage(sourceLanguage);
    } else {
      // If one is English, swap with the other
      setSourceLanguage(targetLanguage);
      setTargetLanguage(sourceLanguage);
    }
  };

  const handleClearText = () => {
    setText('');
  };

  const getLanguageInfo = (lang: Language) => {
    return languages.find(l => l.value === lang);
  };

  const getSamplePhrases = (): string[] => {
    const samples: Record<PhraseCategory, string[]> = {
      greeting: ['Hello, how are you?', 'Good morning', 'Nice to meet you'],
      market: ['How much does this cost?', 'Can you give me a discount?', 'Is this fresh?'],
      food: ['I would like to order food', 'Is this spicy?', 'The food is delicious'],
      transport: ['Where is the bus stop?', 'How much is the fare?', 'Please stop here'],
      social: ['What is your name?', 'Where are you from?', 'Thank you very much'],
      emergency: ['I need help', 'Call the police', 'Where is the hospital?'],
      directions: ['Where is the market?', 'How do I get there?', 'Is it far from here?'],
      accommodation: ['Do you have rooms available?', 'How much per night?', 'Can I see the room?'],
      shopping: ['I want to buy this', 'Do you have other colors?', 'Can I try this on?'],
      cultural: ['What is this festival?', 'Can I take a photo?', 'What is the significance?']
    };
    return samples[category] || [];
  };

  return (
    <div className={`translation-input ${className}`}>
      <div className="input-header">
        <h2 className="input-title">Translate Text</h2>
        <p className="input-subtitle">
          Get instant translations with cultural context and pronunciation guides
        </p>
      </div>

      <form onSubmit={handleSubmit} className="translation-form">
        {/* Language Selection */}
        <div className="language-selection">
          <div className="language-selector">
            <label className="language-label">From</label>
            <select
              value={sourceLanguage}
              onChange={(e) => setSourceLanguage(e.target.value as Language)}
              className="language-select"
            >
              {languages.map(lang => (
                <option key={lang.value} value={lang.value}>
                  {lang.flag} {lang.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwapLanguages}
            className="swap-button"
            aria-label="Swap languages"
          >
            ⇄
          </button>

          <div className="language-selector">
            <label className="language-label">To</label>
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value as Language)}
              className="language-select"
            >
              {languages.map(lang => (
                <option key={lang.value} value={lang.value}>
                  {lang.flag} {lang.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Text Input */}
        <div className="text-input-section">
          <div className="input-header-row">
            <label className="text-label">
              Enter text in {getLanguageInfo(sourceLanguage)?.label}
            </label>
            {text && (
              <button
                type="button"
                onClick={handleClearText}
                className="clear-button"
              >
                Clear
              </button>
            )}
          </div>
          
          <div className="text-input-wrapper">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Type your text in ${getLanguageInfo(sourceLanguage)?.label}...`}
              className="text-input"
              rows={4}
              maxLength={500}
            />
            <div className="character-count">
              {text.length}/500
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="translation-options">
          <div className="option-group">
            <label className="option-label">Formality Level</label>
            <div className="formality-buttons">
              {formalityLevels.map(level => (
                <button
                  key={level.value}
                  type="button"
                  onClick={() => setFormalityLevel(level.value)}
                  className={`formality-button ${formalityLevel === level.value ? 'active' : ''}`}
                >
                  <span className="formality-icon">{level.icon}</span>
                  <span className="formality-label">{level.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="option-group">
            <label className="option-label">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PhraseCategory)}
              className="category-select"
            >
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.icon} {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sample Phrases */}
        <div className="sample-phrases">
          <h4 className="samples-title">Sample phrases for {categories.find(c => c.value === category)?.label}:</h4>
          <div className="samples-list">
            {getSamplePhrases().map((phrase, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setText(phrase)}
                className="sample-phrase"
              >
                {phrase}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!text.trim() || isLoading}
          className="translate-button"
        >
          {isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Translating...
            </>
          ) : (
            <>
              <span className="translate-icon">🔄</span>
              Translate
            </>
          )}
        </button>
      </form>

      {/* Quick Info */}
      <div className="quick-info">
        <div className="info-item">
          <span className="info-icon">🎯</span>
          <span className="info-text">Context-aware translations</span>
        </div>
        <div className="info-item">
          <span className="info-icon">🔊</span>
          <span className="info-text">Pronunciation guides included</span>
        </div>
        <div className="info-item">
          <span className="info-icon">🌍</span>
          <span className="info-text">Regional variations available</span>
        </div>
      </div>
    </div>
  );
};

export default TranslationInput;