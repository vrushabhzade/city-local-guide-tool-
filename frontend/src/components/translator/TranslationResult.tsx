import React, { useState } from 'react';
import { TranslationResponse } from '../../types';
import './TranslationResult.css';

interface TranslationResultProps {
  result: TranslationResponse;
  className?: string;
}

const TranslationResult: React.FC<TranslationResultProps> = ({ result, className = '' }) => {
  const [selectedTranslation, setSelectedTranslation] = useState<number>(0);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);

  const currentTranslation = result.translations[selectedTranslation];

  const handlePlayPronunciation = (text: string, pronunciation: string) => {
    // In a real implementation, this would use text-to-speech or audio files
    setPlayingAudio(text);
    
    // Simulate audio playback
    setTimeout(() => {
      setPlayingAudio(null);
    }, 2000);
    
    // For now, just show an alert with pronunciation
    alert(`Pronunciation: ${pronunciation}`);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // Could show a toast notification here
      console.log('Text copied to clipboard');
    });
  };

  const getContextColor = (context: string): string => {
    const colors: Record<string, string> = {
      always: 'context-always',
      formal: 'context-formal',
      informal: 'context-informal',
      avoid: 'context-avoid'
    };
    return colors[context] || 'context-default';
  };

  const getContextIcon = (context: string): string => {
    const icons: Record<string, string> = {
      always: '✅',
      formal: '🎩',
      informal: '👋',
      avoid: '⚠️'
    };
    return icons[context] || '📋';
  };

  return (
    <div className={`translation-result ${className}`}>
      {/* Header */}
      <div className="result-header">
        <h2 className="result-title">Translation Results</h2>
        <div className="original-text">
          <span className="original-label">Original:</span>
          <span className="original-content">{result.originalText}</span>
        </div>
      </div>

      {/* Translation Tabs */}
      {result.translations.length > 1 && (
        <div className="translation-tabs">
          {result.translations.map((translation, index) => (
            <button
              key={index}
              onClick={() => setSelectedTranslation(index)}
              className={`translation-tab ${selectedTranslation === index ? 'active' : ''}`}
            >
              <span className="tab-language">{translation.language}</span>
              <span className="tab-formality">{translation.context.appropriatenessLevel}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Translation */}
      <div className="main-translation">
        <div className="translation-header">
          <div className="translation-meta">
            <span className="translation-language">
              {currentTranslation.language.charAt(0).toUpperCase() + currentTranslation.language.slice(1)}
            </span>
            <span className={`appropriateness-badge ${getContextColor(currentTranslation.context.appropriatenessLevel)}`}>
              {getContextIcon(currentTranslation.context.appropriatenessLevel)} 
              {currentTranslation.context.appropriatenessLevel}
            </span>
          </div>
          
          <div className="translation-actions">
            <button
              onClick={() => handlePlayPronunciation(currentTranslation.translatedText, currentTranslation.pronunciation)}
              className="action-button play-button"
              disabled={playingAudio === currentTranslation.translatedText}
            >
              {playingAudio === currentTranslation.translatedText ? '🔊' : '🔉'}
            </button>
            <button
              onClick={() => handleCopyText(currentTranslation.translatedText)}
              className="action-button copy-button"
            >
              📋
            </button>
          </div>
        </div>

        <div className="translation-content">
          <div className="translated-text">{currentTranslation.translatedText}</div>
          <div className="pronunciation-guide">
            <span className="pronunciation-label">Pronunciation:</span>
            <span className="pronunciation-text">{currentTranslation.pronunciation}</span>
            <button
              onClick={() => handlePlayPronunciation(currentTranslation.translatedText, currentTranslation.pronunciation)}
              className="pronunciation-play"
              disabled={playingAudio === currentTranslation.translatedText}
            >
              {playingAudio === currentTranslation.translatedText ? '🔊' : '🔉'}
            </button>
          </div>
        </div>

        {/* Context Information */}
        <div className="context-info">
          <h4 className="context-title">Context & Usage</h4>
          <div className="context-details">
            <div className="context-item">
              <span className="context-label">Situation:</span>
              <span className="context-value">{currentTranslation.context.situation}</span>
            </div>
            
            {currentTranslation.context.culturalSignificance && (
              <div className="context-item">
                <span className="context-label">Cultural Note:</span>
                <span className="context-value">{currentTranslation.context.culturalSignificance}</span>
              </div>
            )}
            
            {currentTranslation.context.genderConsiderations && (
              <div className="context-item">
                <span className="context-label">Gender Considerations:</span>
                <span className="context-value">{currentTranslation.context.genderConsiderations}</span>
              </div>
            )}
            
            {currentTranslation.context.ageConsiderations && (
              <div className="context-item">
                <span className="context-label">Age Considerations:</span>
                <span className="context-value">{currentTranslation.context.ageConsiderations}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tone Variations */}
        {currentTranslation.toneVariations.length > 0 && (
          <div className="tone-variations">
            <h4 className="variations-title">Tone Variations</h4>
            <div className="variations-grid">
              {currentTranslation.toneVariations.map((variation, index) => (
                <div key={index} className="variation-card">
                  <div className="variation-header">
                    <span className="variation-level">{variation.level}</span>
                    <button
                      onClick={() => handlePlayPronunciation(variation.text, variation.pronunciation)}
                      className="variation-play"
                      disabled={playingAudio === variation.text}
                    >
                      {playingAudio === variation.text ? '🔊' : '🔉'}
                    </button>
                  </div>
                  <div className="variation-text">{variation.text}</div>
                  <div className="variation-pronunciation">{variation.pronunciation}</div>
                  <div className="variation-usage">{variation.usage}</div>
                  {variation.culturalNote && (
                    <div className="variation-note">{variation.culturalNote}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Regional Variations */}
        {currentTranslation.regionalVariations.length > 0 && (
          <div className="regional-variations">
            <h4 className="regional-title">Regional Variations</h4>
            <div className="regional-grid">
              {currentTranslation.regionalVariations.map((regional, index) => (
                <div key={index} className="regional-card">
                  <div className="regional-header">
                    <span className="regional-region">{regional.region}</span>
                    <button
                      onClick={() => handlePlayPronunciation(regional.variation, regional.pronunciation)}
                      className="regional-play"
                      disabled={playingAudio === regional.variation}
                    >
                      {playingAudio === regional.variation ? '🔊' : '🔉'}
                    </button>
                  </div>
                  <div className="regional-text">{regional.variation}</div>
                  <div className="regional-pronunciation">{regional.pronunciation}</div>
                  <div className="regional-usage">{regional.usage}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cultural Notes */}
        {currentTranslation.culturalNotes.length > 0 && (
          <div className="cultural-notes">
            <h4 className="notes-title">Cultural Notes</h4>
            <ul className="notes-list">
              {currentTranslation.culturalNotes.map((note, index) => (
                <li key={index} className="note-item">{note}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Usage Examples */}
        {currentTranslation.usageExamples.length > 0 && (
          <div className="usage-examples">
            <h4 className="examples-title">Usage Examples</h4>
            <div className="examples-list">
              {currentTranslation.usageExamples.map((example, index) => (
                <div key={index} className="example-item">
                  <span className="example-icon">💬</span>
                  <span className="example-text">{example}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Pronunciation Guide */}
      <div className="pronunciation-section">
        <h3 className="pronunciation-title">Pronunciation Guide</h3>
        <div className="pronunciation-details">
          <div className="pronunciation-item">
            <span className="pronunciation-label">Phonetic:</span>
            <span className="pronunciation-value">{result.pronunciationGuide.phonetic}</span>
          </div>
          
          <div className="pronunciation-item">
            <span className="pronunciation-label">Stress Pattern:</span>
            <span className="pronunciation-value">{result.pronunciationGuide.stressPattern}</span>
          </div>
          
          {result.pronunciationGuide.commonMistakes.length > 0 && (
            <div className="pronunciation-mistakes">
              <span className="mistakes-label">Common Mistakes:</span>
              <ul className="mistakes-list">
                {result.pronunciationGuide.commonMistakes.map((mistake, index) => (
                  <li key={index} className="mistake-item">{mistake}</li>
                ))}
              </ul>
            </div>
          )}
          
          {result.pronunciationGuide.tips.length > 0 && (
            <div className="pronunciation-tips">
              <span className="tips-label">Tips:</span>
              <ul className="tips-list">
                {result.pronunciationGuide.tips.map((tip, index) => (
                  <li key={index} className="tip-item">{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Suggestions */}
      {result.suggestions.length > 0 && (
        <div className="suggestions-section">
          <h3 className="suggestions-title">Related Suggestions</h3>
          <div className="suggestions-list">
            {result.suggestions.map((suggestion, index) => (
              <button key={index} className="suggestion-item">
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Cultural Tips */}
      {result.culturalTips.length > 0 && (
        <div className="cultural-tips">
          <h3 className="tips-title">Cultural Tips</h3>
          <div className="tips-grid">
            {result.culturalTips.map((tip, index) => (
              <div key={index} className="tip-card">
                <span className="tip-icon">💡</span>
                <span className="tip-text">{tip}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TranslationResult;