import React, { useState } from 'react';
import { CulturalInfo } from '../../types';
import './CulturalContent.css';

interface CulturalContentProps {
  culturalInfo: CulturalInfo;
  className?: string;
}

const CulturalContent: React.FC<CulturalContentProps> = ({ culturalInfo, className = '' }) => {
  const [activeTab, setActiveTab] = useState<'traditions' | 'social' | 'religious' | 'language'>('traditions');
  const [expandedTradition, setExpandedTradition] = useState<string | null>(null);
  const [expandedSite, setExpandedSite] = useState<string | null>(null);

  const tabs = [
    { id: 'traditions', label: 'Traditions', icon: '🎭', count: culturalInfo.traditions?.length || 0 },
    { id: 'social', label: 'Social Norms', icon: '🤝', count: culturalInfo.socialNorms?.length || 0 },
    { id: 'religious', label: 'Religious Sites', icon: '🕉️', count: culturalInfo.religiousSites?.length || 0 },
    { id: 'language', label: 'Language', icon: '🗣️', count: culturalInfo.languageContext?.commonPhrases?.length || 0 }
  ] as const;

  const toggleTraditionExpanded = (traditionId: string) => {
    setExpandedTradition(expandedTradition === traditionId ? null : traditionId);
  };

  const toggleSiteExpanded = (siteId: string) => {
    setExpandedSite(expandedSite === siteId ? null : siteId);
  };

  const getSocialNormIcon = (category: string): string => {
    const icons: Record<string, string> = {
      greeting: '👋',
      dining: '🍽️',
      dress: '👗',
      behavior: '🎭',
      communication: '💬'
    };
    return icons[category] || '📋';
  };

  const getSocialNormColor = (category: string): string => {
    const colors: Record<string, string> = {
      greeting: 'norm-greeting',
      dining: 'norm-dining',
      dress: 'norm-dress',
      behavior: 'norm-behavior',
      communication: 'norm-communication'
    };
    return colors[category] || 'norm-default';
  };

  const getReligiousIcon = (type: string): string => {
    const icons: Record<string, string> = {
      temple: '🛕',
      mosque: '🕌',
      church: '⛪',
      gurudwara: '🏛️',
      monastery: '🏯',
      shrine: '⛩️'
    };
    return icons[type] || '🏛️';
  };

  return (
    <div className={`cultural-content ${className}`}>
      {/* Header */}
      <div className="cultural-header">
        <h1 className="cultural-title">Cultural Guide for {culturalInfo.region}</h1>
        <p className="cultural-subtitle">
          Discover the rich traditions, customs, and cultural practices of this region
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="cultural-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
            <span className="tab-count">({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {/* Traditions Tab */}
        {activeTab === 'traditions' && (
          <div className="traditions-section">
            <div className="section-header">
              <h2 className="section-title">🎭 Cultural Traditions</h2>
              <p className="section-description">
                Learn about the time-honored traditions that shape the cultural identity of {culturalInfo.region}
              </p>
            </div>

            <div className="traditions-grid">
              {culturalInfo.traditions && culturalInfo.traditions.map(tradition => (
                <div key={tradition.id} className="tradition-card">
                  <div className="tradition-header">
                    <h3 className="tradition-name">{tradition.name}</h3>
                    {tradition.seasonality && (
                      <span className="tradition-season">{tradition.seasonality}</span>
                    )}
                  </div>

                  <div className="tradition-content">
                    <p className={`tradition-description ${expandedTradition === tradition.id ? 'expanded' : ''}`}>
                      {tradition.description}
                    </p>

                    {tradition.description.length > 200 && (
                      <button 
                        className="expand-btn"
                        onClick={() => toggleTraditionExpanded(tradition.id)}
                      >
                        {expandedTradition === tradition.id ? 'Show Less' : 'Read More'}
                      </button>
                    )}

                    <div className="tradition-details">
                      <div className="detail-section">
                        <h4 className="detail-title">Historical Context</h4>
                        <p className="detail-text">{tradition.historicalContext}</p>
                      </div>

                      <div className="detail-section">
                        <h4 className="detail-title">Social Context</h4>
                        <p className="detail-text">{tradition.socialContext}</p>
                      </div>

                      {tradition.practicalGuidance.length > 0 && (
                        <div className="detail-section">
                          <h4 className="detail-title">Practical Guidance</h4>
                          <ul className="guidance-list">
                            {tradition.practicalGuidance.map((guidance, index) => (
                              <li key={index} className="guidance-item">{guidance}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {tradition.communityRelevance.length > 0 && (
                        <div className="detail-section">
                          <h4 className="detail-title">Community Relevance</h4>
                          <div className="relevance-tags">
                            {tradition.communityRelevance.map((relevance, index) => (
                              <span key={index} className="relevance-tag">{relevance}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {tradition.modernAdaptations && (
                        <div className="detail-section">
                          <h4 className="detail-title">Modern Adaptations</h4>
                          <p className="detail-text">{tradition.modernAdaptations}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Social Norms Tab */}
        {activeTab === 'social' && (
          <div className="social-section">
            <div className="section-header">
              <h2 className="section-title">🤝 Social Norms & Etiquette</h2>
              <p className="section-description">
                Understanding social customs and appropriate behavior in different contexts
              </p>
            </div>

            <div className="social-norms-grid">
              {culturalInfo.socialNorms && culturalInfo.socialNorms.map((norm, index) => (
                <div key={index} className={`social-norm-card ${getSocialNormColor(norm.category)}`}>
                  <div className="norm-header">
                    <div className="norm-category">
                      <span className="norm-icon">{getSocialNormIcon(norm.category)}</span>
                      <span className="norm-category-name">{norm.category.toUpperCase()}</span>
                    </div>
                  </div>

                  <div className="norm-content">
                    <p className="norm-description">{norm.description}</p>

                    <div className="dos-donts">
                      {norm.dosDonts.dos.length > 0 && (
                        <div className="dos-section">
                          <h4 className="dos-title">✅ Do's</h4>
                          <ul className="dos-list">
                            {norm.dosDonts.dos.map((doItem, idx) => (
                              <li key={idx} className="do-item">{doItem}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {norm.dosDonts.donts.length > 0 && (
                        <div className="donts-section">
                          <h4 className="donts-title">❌ Don'ts</h4>
                          <ul className="donts-list">
                            {norm.dosDonts.donts.map((dontItem, idx) => (
                              <li key={idx} className="dont-item">{dontItem}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {norm.contextualNotes && (
                      <div className="contextual-notes">
                        <h4 className="notes-title">📝 Additional Notes</h4>
                        <p className="notes-text">{norm.contextualNotes}</p>
                      </div>
                    )}

                    {(norm.genderConsiderations || norm.ageConsiderations) && (
                      <div className="considerations">
                        {norm.genderConsiderations && (
                          <div className="consideration-item">
                            <span className="consideration-label">Gender Considerations:</span>
                            <span className="consideration-text">{norm.genderConsiderations}</span>
                          </div>
                        )}
                        {norm.ageConsiderations && (
                          <div className="consideration-item">
                            <span className="consideration-label">Age Considerations:</span>
                            <span className="consideration-text">{norm.ageConsiderations}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Religious Sites Tab */}
        {activeTab === 'religious' && (
          <div className="religious-section">
            <div className="section-header">
              <h2 className="section-title">🕉️ Religious Sites & Etiquette</h2>
              <p className="section-description">
                Guidelines for respectful visits to religious and spiritual places
              </p>
            </div>

            <div className="religious-sites-grid">
              {culturalInfo.religiousSites && culturalInfo.religiousSites.map(site => (
                <div key={site.id} className="religious-site-card">
                  <div className="site-header">
                    <div className="site-title-section">
                      <h3 className="site-name">{site.name}</h3>
                      <span className="site-type">
                        {getReligiousIcon(site.type)} {site.type}
                      </span>
                    </div>
                  </div>

                  <div className="site-content">
                    <div className="site-significance">
                      <h4 className="significance-title">Significance</h4>
                      <p className={`significance-text ${expandedSite === site.id ? 'expanded' : ''}`}>
                        {site.significance}
                      </p>
                      
                      {site.significance.length > 150 && (
                        <button 
                          className="expand-btn"
                          onClick={() => toggleSiteExpanded(site.id)}
                        >
                          {expandedSite === site.id ? 'Show Less' : 'Read More'}
                        </button>
                      )}
                    </div>

                    <div className="etiquette-section">
                      <h4 className="etiquette-title">Etiquette Guidelines</h4>
                      
                      <div className="etiquette-grid">
                        <div className="etiquette-item">
                          <h5 className="etiquette-subtitle">👗 Dress Code</h5>
                          <ul className="etiquette-list">
                            {site.etiquette.dressCode.map((code, index) => (
                              <li key={index}>{code}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="etiquette-item">
                          <h5 className="etiquette-subtitle">🙏 Behavior</h5>
                          <ul className="etiquette-list">
                            {site.etiquette.behaviorGuidelines.map((guideline, index) => (
                              <li key={index}>{guideline}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="etiquette-item">
                          <h5 className="etiquette-subtitle">📸 Photography</h5>
                          <p className="photography-rules">{site.etiquette.photographyRules}</p>
                        </div>

                        <div className="etiquette-item">
                          <h5 className="etiquette-subtitle">🕐 Visiting Hours</h5>
                          <p className="visiting-hours">{site.etiquette.visitingHours}</p>
                        </div>
                      </div>

                      {site.etiquette.offeringProtocol && (
                        <div className="offering-protocol">
                          <h5 className="protocol-title">🎁 Offering Protocol</h5>
                          <p className="protocol-text">{site.etiquette.offeringProtocol}</p>
                        </div>
                      )}

                      {site.etiquette.specialConsiderations.length > 0 && (
                        <div className="special-considerations">
                          <h5 className="considerations-title">⚠️ Special Considerations</h5>
                          <ul className="considerations-list">
                            {site.etiquette.specialConsiderations.map((consideration, index) => (
                              <li key={index}>{consideration}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="site-footer">
                      <div className="accessibility-info">
                        <span className="accessibility-icon">♿</span>
                        <span className="accessibility-text">{site.accessibility}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Language Tab */}
        {activeTab === 'language' && (
          <div className="language-section">
            <div className="section-header">
              <h2 className="section-title">🗣️ Language & Communication</h2>
              <p className="section-description">
                Essential phrases and communication styles for better local interaction
              </p>
            </div>

            <div className="language-content">
              <div className="language-overview">
                <div className="primary-languages">
                  <h3 className="languages-title">Primary Languages</h3>
                  <div className="languages-list">
                    {culturalInfo.languageContext?.primaryLanguages?.map((language, index) => (
                      <span key={index} className="language-tag">{language}</span>
                    )) || <span className="language-tag">Not specified</span>}
                  </div>
                </div>

                <div className="communication-style">
                  <h3 className="style-title">Communication Style</h3>
                  <p className="style-description">{culturalInfo.languageContext?.communicationStyle || 'Not specified'}</p>
                </div>
              </div>

              <div className="common-phrases">
                <h3 className="phrases-title">Common Phrases</h3>
                <div className="phrases-grid">
                  {culturalInfo.languageContext?.commonPhrases?.map((phrase, index) => (
                    <div key={index} className="phrase-card">
                      <div className="phrase-english">{phrase.english}</div>
                      <div className="phrase-local">{phrase.local}</div>
                      <div className="phrase-pronunciation">
                        <span className="pronunciation-label">Pronunciation:</span>
                        <span className="pronunciation-text">{phrase.pronunciation}</span>
                      </div>
                      <div className="phrase-context">
                        <span className="context-label">Context:</span>
                        <span className="context-text">{phrase.context}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {culturalInfo.languageContext?.dialectVariations?.length > 0 && (
                <div className="dialect-variations">
                  <h3 className="variations-title">Dialect Variations</h3>
                  <div className="variations-list">
                    {culturalInfo.languageContext.dialectVariations.map((variation, index) => (
                      <span key={index} className="variation-tag">{variation}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CulturalContent;