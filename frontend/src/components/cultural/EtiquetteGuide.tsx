import React, { useState, useMemo } from 'react';
import { EtiquetteRule } from '../../types';
import './EtiquetteGuide.css';

interface EtiquetteGuideProps {
  etiquetteRules: EtiquetteRule[];
  className?: string;
}

const EtiquetteGuide: React.FC<EtiquetteGuideProps> = ({ etiquetteRules, className = '' }) => {
  const [selectedContext, setSelectedContext] = useState<string>('all');
  const [selectedImportance, setSelectedImportance] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const contexts = useMemo(() => {
    const contextSet = new Set(etiquetteRules.map(rule => rule.context));
    return ['all', ...Array.from(contextSet)];
  }, [etiquetteRules]);

  const importanceLevels = ['all', 'critical', 'important', 'recommended'];

  const filteredRules = useMemo(() => {
    return etiquetteRules.filter(rule => {
      const contextMatch = selectedContext === 'all' || rule.context === selectedContext;
      const importanceMatch = selectedImportance === 'all' || rule.importance === selectedImportance;
      const searchMatch = searchTerm === '' || 
        rule.rule.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rule.explanation.toLowerCase().includes(searchTerm.toLowerCase());
      
      return contextMatch && importanceMatch && searchMatch;
    });
  }, [etiquetteRules, selectedContext, selectedImportance, searchTerm]);

  const getContextIcon = (context: string): string => {
    const icons: Record<string, string> = {
      dining: '🍽️',
      religious: '🙏',
      social: '👥',
      business: '💼',
      family: '👨‍👩‍👧‍👦',
      all: '📋'
    };
    return icons[context] || '📋';
  };

  const getContextColor = (context: string): string => {
    const colors: Record<string, string> = {
      dining: 'context-dining',
      religious: 'context-religious',
      social: 'context-social',
      business: 'context-business',
      family: 'context-family'
    };
    return colors[context] || 'context-default';
  };

  const getImportanceIcon = (importance: string): string => {
    const icons: Record<string, string> = {
      critical: '🚨',
      important: '⚠️',
      recommended: '💡'
    };
    return icons[importance] || '💡';
  };

  const getImportanceColor = (importance: string): string => {
    const colors: Record<string, string> = {
      critical: 'importance-critical',
      important: 'importance-important',
      recommended: 'importance-recommended'
    };
    return colors[importance] || 'importance-recommended';
  };

  const groupedRules = useMemo(() => {
    const grouped: Record<string, EtiquetteRule[]> = {};
    filteredRules.forEach(rule => {
      if (!grouped[rule.context]) {
        grouped[rule.context] = [];
      }
      grouped[rule.context].push(rule);
    });
    
    // Sort rules within each context by importance
    Object.keys(grouped).forEach(context => {
      grouped[context].sort((a, b) => {
        const importanceOrder = { critical: 0, important: 1, recommended: 2 };
        return importanceOrder[a.importance] - importanceOrder[b.importance];
      });
    });
    
    return grouped;
  }, [filteredRules]);

  return (
    <div className={`etiquette-guide ${className}`}>
      {/* Header */}
      <div className="etiquette-header">
        <h1 className="etiquette-title">Etiquette Guide</h1>
        <p className="etiquette-subtitle">
          Essential do's and don'ts for respectful cultural interaction
        </p>
      </div>

      {/* Search and Filters */}
      <div className="etiquette-controls">
        <div className="search-section">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search etiquette rules..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                className="clear-search"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="filters-section">
          <div className="filter-group">
            <label className="filter-label">Context</label>
            <select 
              className="filter-select"
              value={selectedContext}
              onChange={(e) => setSelectedContext(e.target.value)}
            >
              {contexts.map(context => (
                <option key={context} value={context}>
                  {getContextIcon(context)} {context === 'all' ? 'All Contexts' : context.charAt(0).toUpperCase() + context.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Importance</label>
            <select 
              className="filter-select"
              value={selectedImportance}
              onChange={(e) => setSelectedImportance(e.target.value)}
            >
              {importanceLevels.map(level => (
                <option key={level} value={level}>
                  {level === 'all' ? '📋 All Levels' : `${getImportanceIcon(level)} ${level.charAt(0).toUpperCase() + level.slice(1)}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="results-summary">
          <span className="results-count">
            {filteredRules.length} rule{filteredRules.length !== 1 ? 's' : ''} found
          </span>
        </div>
      </div>

      {/* Etiquette Content */}
      <div className="etiquette-content">
        {Object.keys(groupedRules).length === 0 ? (
          <div className="no-rules">
            <div className="no-rules-icon">🔍</div>
            <h3>No etiquette rules found</h3>
            <p>Try adjusting your search terms or filters to see more rules.</p>
          </div>
        ) : (
          Object.entries(groupedRules).map(([context, rules]) => (
            <div key={context} className={`context-section ${getContextColor(context)}`}>
              <div className="context-header">
                <h2 className="context-title">
                  <span className="context-icon">{getContextIcon(context)}</span>
                  {context.charAt(0).toUpperCase() + context.slice(1)} Etiquette
                </h2>
                <span className="context-count">{rules.length} rules</span>
              </div>

              <div className="rules-grid">
                {rules.map((rule, index) => (
                  <div key={index} className={`etiquette-rule-card ${getImportanceColor(rule.importance)}`}>
                    <div className="rule-header">
                      <div className="rule-importance">
                        <span className="importance-icon">{getImportanceIcon(rule.importance)}</span>
                        <span className="importance-label">{rule.importance.toUpperCase()}</span>
                      </div>
                    </div>

                    <div className="rule-content">
                      <h3 className="rule-title">{rule.rule}</h3>
                      <p className="rule-explanation">{rule.explanation}</p>

                      {rule.consequences && (
                        <div className="rule-consequences">
                          <h4 className="consequences-title">⚠️ Consequences</h4>
                          <p className="consequences-text">{rule.consequences}</p>
                        </div>
                      )}

                      {rule.alternatives && rule.alternatives.length > 0 && (
                        <div className="rule-alternatives">
                          <h4 className="alternatives-title">💡 Alternatives</h4>
                          <ul className="alternatives-list">
                            {rule.alternatives.map((alternative, altIndex) => (
                              <li key={altIndex} className="alternative-item">
                                {alternative}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick Reference */}
      {filteredRules.length > 0 && (
        <div className="quick-reference">
          <h2 className="reference-title">Quick Reference</h2>
          <div className="reference-grid">
            <div className="reference-section">
              <h3 className="reference-subtitle">🚨 Critical Rules</h3>
              <div className="reference-count">
                {filteredRules.filter(r => r.importance === 'critical').length}
              </div>
              <p className="reference-description">Must follow to avoid serious offense</p>
            </div>

            <div className="reference-section">
              <h3 className="reference-subtitle">⚠️ Important Rules</h3>
              <div className="reference-count">
                {filteredRules.filter(r => r.importance === 'important').length}
              </div>
              <p className="reference-description">Highly recommended for respect</p>
            </div>

            <div className="reference-section">
              <h3 className="reference-subtitle">💡 Recommended Rules</h3>
              <div className="reference-count">
                {filteredRules.filter(r => r.importance === 'recommended').length}
              </div>
              <p className="reference-description">Good practices to follow</p>
            </div>

            <div className="reference-section">
              <h3 className="reference-subtitle">📋 Total Contexts</h3>
              <div className="reference-count">
                {Object.keys(groupedRules).length}
              </div>
              <p className="reference-description">Different social situations</p>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="etiquette-legend">
        <h3 className="legend-title">Legend</h3>
        <div className="legend-grid">
          <div className="legend-item">
            <span className="legend-icon">🚨</span>
            <span className="legend-text">Critical - Must follow to avoid serious cultural offense</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">⚠️</span>
            <span className="legend-text">Important - Highly recommended for showing respect</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">💡</span>
            <span className="legend-text">Recommended - Good practices that enhance interactions</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EtiquetteGuide;