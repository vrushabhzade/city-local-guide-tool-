import React, { useState, useEffect } from 'react';
import './SlangExplorer.css';

interface SlangEntry {
  englishText: string;
  marathiText: string;
  hindiText: string;
  pronunciation: string;
  category: string;
  meaning?: string;
  context?: string;
  culturalSignificance?: string;
  usageFrequency?: string;
  toneVariations?: {
    formal?: string;
    casual?: string;
    friendly?: string;
    humorous?: string;
  };
  usageExamples?: string[];
  regionalVariations?: {
    [key: string]: string;
  };
  whenToUse?: string;
  whenToAvoid?: string;
  culturalNote?: string;
  relatedPhrases?: string[];
  commonResponses?: string[];
  bargainingFollowUps?: string[];
  autoRickshawTerms?: {
    [key: string]: string;
  };
  driverRefusalResponses?: string[];
  usageLevels?: {
    [key: string]: string;
  };
  handGesture?: string;
}

interface SlangExplorerProps {
  className?: string;
}

const SlangExplorer: React.FC<SlangExplorerProps> = ({ className = '' }) => {
  const [slangEntries, setSlangEntries] = useState<SlangEntry[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const categories = [
    { value: 'all', label: 'All Categories', icon: '📚', description: 'Complete Maharashtra slang guide' },
    { value: 'core_slang', label: 'Core Slang', icon: '⭐', description: 'Essential words used across all cities' },
    { value: 'market_shopping', label: 'Market & Shopping', icon: '🛒', description: 'Bargaining and shopping phrases' },
    { value: 'food_dining', label: 'Food & Dining', icon: '🍛', description: 'Restaurant and street food interactions' },
    { value: 'transportation', label: 'Transportation', icon: '🚗', description: 'Auto-rickshaw and taxi negotiations' },
    { value: 'social_interaction', label: 'Social Interaction', icon: '👥', description: 'Greetings and social phrases' },
    { value: 'greeting', label: 'Greetings', icon: '👋', description: 'Basic greetings and courtesies' }
  ];

  useEffect(() => {
    fetchSlangEntries();
  }, []);

  const fetchSlangEntries = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/translations/slang');
      if (response.ok) {
        const result = await response.json();
        setSlangEntries(result.data || []);
      } else {
        // Use fallback data
        setSlangEntries(getFallbackSlangData());
      }
    } catch (error) {
      console.error('Error fetching slang entries:', error);
      setSlangEntries(getFallbackSlangData());
    } finally {
      setLoading(false);
    }
  };

  const getFallbackSlangData = (): SlangEntry[] => {
    // Comprehensive fallback data based on the Maharashtra slang guide
    return [
      {
        englishText: 'Chalega',
        marathiText: 'चलेगा',
        hindiText: 'चलेगा',
        pronunciation: 'Chuh-lay-guh',
        category: 'core_slang',
        meaning: 'It will work / It\'s okay / Let\'s go with it',
        context: 'Flexible, optimistic attitude; accepting approximate solutions',
        culturalSignificance: 'Defines Maharashtra\'s adaptable mindset',
        usageFrequency: 'Very high - heard everywhere daily',
        toneVariations: {
          formal: 'Ye sahi hoga (This will be fine)',
          casual: 'Chalega na? (Should be okay, right?)',
          friendly: 'Bhai, chalega yaar! (Come on, it\'ll work out!)',
          humorous: 'Chalega... kal dekh lenge (It\'ll work... we\'ll see tomorrow!)'
        },
        usageExamples: [
          'Hotel fully booked? "Chalega, koi aur hotel dhundo" (Okay, find another hotel)',
          'Train delayed? "Chalega, traffic se bach jayenge" (Fine, we\'ll avoid traffic)',
          'Food imperfect? "Chalega, khao" (It\'s okay, eat it)'
        ],
        regionalVariations: {
          mumbai: 'Very common (fast-paced, solution-oriented culture)',
          nashik: 'Common (relaxed, spiritual attitude)',
          kolhapur: 'Less common (more strict, traditional approach)',
          alibaug: 'Very common (beach relaxation mindset)'
        },
        whenToUse: 'Getting late? Adjustment needed? Use chalega!',
        whenToAvoid: 'Serious situations (legal, medical, safety issues)'
      },
      {
        englishText: 'Jugaad',
        marathiText: 'जुगाड़',
        hindiText: 'जुगाड़',
        pronunciation: 'Joo-gaad',
        category: 'core_slang',
        meaning: 'Creative problem-solving / Quick solution / Makeshift arrangement',
        context: 'Indian innovation - finding unconventional solutions with limited resources',
        culturalSignificance: 'Core to Indian entrepreneurship & resourcefulness',
        toneVariations: {
          formal: 'Samadhan nikal diya (We found a solution)',
          casual: 'Jugaad kar lenge (We\'ll manage something)',
          friendly: 'Bhai, jugaad karte hain! (Come on, let\'s figure it out!)',
          humorous: 'Ye jugaad toh Bollywood mein dikhai dega (This solution seems from a movie!)'
        },
        usageExamples: [
          'AC broken? "Jugaad karte hain, fan laga do" (Let\'s fix it - turn on the fan)',
          'No transport? "Jugaad kar, kisi ka bike maang le" (Solve it - borrow someone\'s bike)',
          'Item unavailable? "Jugaad kar, dosra le de" (Figure it out - give them an alternative)'
        ],
        regionalVariations: {
          nagpur: 'Very common (entrepreneurial IT culture)',
          baramati: 'Very common (agricultural innovation)',
          pune: 'Common (startup mindset)',
          kolhapur: 'Less common (traditional approach)'
        },
        whenToUse: 'Problem-solving, innovation discussions, entrepreneurship',
        whenToAvoid: 'Formal situations, serious/legal matters'
      },
      {
        englishText: 'Pakka',
        marathiText: 'पक्का',
        hindiText: 'पक्का',
        pronunciation: 'Puck-kuh',
        category: 'core_slang',
        meaning: 'Solid / Genuine / Permanent / Sure / Authentic',
        context: 'Quality assurance, trust, reliability',
        culturalSignificance: 'Trust & authenticity valued in commerce & relationships',
        toneVariations: {
          formal: 'Pakka guarantee hai (It\'s a solid guarantee)',
          casual: 'Pakka bol, acha hoga? (Promise it\'ll be good?)',
          friendly: 'Bhai, pakka deal! (Brother, it\'s a solid deal!)',
          humorous: 'Ye pakka hai... abhi ke liye (This is solid... for now!)'
        },
        usageExamples: [
          'Quality assurance? "Pakka, jhooth nahi bolega" (He\'s genuine, won\'t lie)',
          'Building material? "Pakka cement lagana" (Use solid cement)',
          'Promise-making? "Pakka ek pal mein aa jayunga" (I promise I\'ll come in a moment)',
          'Relationship trust? "Ye banda pakka hai" (This guy is trustworthy)'
        ],
        regionalVariations: {
          all_cities: 'Universal usage, consistently understood',
          kolhapur_nashik: 'Extra emphasis (warrior/spiritual trustworthiness)',
          mumbai: 'Common but faster pace'
        },
        whenToUse: 'Quality checking, trust-building, guarantees',
        whenToAvoid: 'Never - appropriate everywhere'
      },
      {
        englishText: 'Kya Dam Hoga?',
        marathiText: 'क्या दाम होगा?',
        hindiText: 'क्या दाम होगा?',
        pronunciation: 'Kya dum huh-guh?',
        category: 'market_shopping',
        meaning: 'What\'s the price? / How much does this cost?',
        context: 'Market bargaining, shopping',
        culturalSignificance: 'Bargaining is expected & welcomed in traditional markets',
        toneVariations: {
          formal: 'Is item ka dam kya hai? (What is the price of this item?)',
          casual: 'Kitne ka hai? (How much?)',
          friendly: 'Bhai, ye kitne ka diye? (Brother, what are you asking for this?)',
          humorous: 'Is dhanda se toh amir hone ka hai! (With this pricing, you\'ll become rich!)'
        },
        bargainingFollowUps: [
          'Thoda kam kar do (Give it for less)',
          'Ye toh bohot mahnga hai (This is very expensive)',
          'Dosra dukan mein sasta hai (It\'s cheaper at another shop)',
          'Mujhe sirf ₹50 hai (I only have ₹50)',
          'Last price kya hai? (What\'s your final price?)'
        ],
        regionalVariations: {
          mumbai: 'Fast-paced "Ye kitne ka?" (Direct, quick)',
          nashik: 'Relaxed, friendly bargaining',
          kolhapur: 'Firm prices, less bargaining expected',
          baramati: 'Friendly negotiation'
        },
        whenToUse: 'Street markets, shops, street vendors',
        whenToAvoid: 'Fixed-price modern shops, malls (pre-set prices)',
        culturalNote: 'Offer 20-30% less than asking price. It\'s a friendly interaction, not aggressive. Smile and be respectful. Accept final price gracefully.'
      },
      {
        englishText: 'Meter Chalao',
        marathiText: 'मीटर चलाओ',
        hindiText: 'मीटर चलाओ',
        pronunciation: 'Mee-tar chuh-lao',
        category: 'transportation',
        meaning: 'Turn on the meter / Use the meter',
        context: 'Requesting fair pricing in metered cabs',
        culturalSignificance: 'Anti-corruption, transparency expected',
        toneVariations: {
          formal: 'Kripaya meter on kar dijiye (Please turn on the meter)',
          casual: 'Meter lagao na (Switch on the meter)',
          friendly: 'Bhai, meter chalao, sab theek ho jayega (Brother, use meter, everything will be fine)',
          humorous: 'Meter nahi tha? Fix karo! (The meter wasn\'t working? Fix it!)'
        },
        usageExamples: [
          'Entering taxi: "Meter chalao" (Turn on meter)',
          'Noticing meter off: "Meter nahi chal raha?" (The meter isn\'t working?)',
          'Being diplomatic: "Meter lagao bhai, meri budget hai" (Use meter brother, I have a budget)'
        ],
        driverRefusalResponses: [
          'Driver: "Meter nahi chalta" (Meter is broken)',
          'Response: "Toh fixed rate de" (Then give a fixed rate) or find another taxi',
          'If rate seems unfair, don\'t board'
        ],
        whenToUse: 'All official taxis, cabs in cities',
        whenToAvoid: 'Pre-negotiated deals (agreed price overrides meter)',
        culturalNote: 'Meters in major cities (Mumbai, Pune, Aurangabad). Respect for fair pricing system. Drivers appreciate honesty.'
      },
      {
        englishText: 'Namaste',
        marathiText: 'नमस्ते',
        hindiText: 'नमस्ते',
        pronunciation: 'Nuh-mus-tay',
        category: 'social_interaction',
        meaning: 'Hello / Goodbye / Respectful greeting',
        context: 'All situations, most respectful greeting',
        culturalSignificance: 'Ancient Sanskrit greeting; "I bow to you"',
        usageLevels: {
          elders: 'Namaste uncle/aunty (Most respectful)',
          peers: 'Namaste (Friendly)',
          casualFriends: 'Namaste yaar (With warmth)',
          goodbye: 'Namaste (While leaving)'
        },
        handGesture: 'Palms together at chest level, slight bow',
        whenToUse: 'Meeting anyone, showing respect, formal situations',
        whenToAvoid: 'Never inappropriate - always respectful',
        culturalNote: 'Universal greeting across all religions and regions in Maharashtra'
      }
    ];
  };

  const filteredEntries = slangEntries.filter(entry => {
    const categoryMatch = selectedCategory === 'all' || entry.category === selectedCategory;
    const searchMatch = searchTerm === '' || 
      entry.englishText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.marathiText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.hindiText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (entry.meaning && entry.meaning.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return categoryMatch && searchMatch;
  });

  const toggleExpanded = (entryText: string) => {
    setExpandedEntry(expandedEntry === entryText ? null : entryText);
  };

  const playPronunciation = (pronunciation: string) => {
    // In a real implementation, this would use text-to-speech
    alert(`Pronunciation: ${pronunciation}`);
  };

  const getCategoryInfo = (categoryValue: string) => {
    return categories.find(c => c.value === categoryValue);
  };

  if (loading) {
    return (
      <div className={`slang-explorer loading ${className}`}>
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading Maharashtra Slang Guide...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`slang-explorer ${className}`}>
      {/* Header */}
      <div className="slang-header">
        <h1 className="slang-title">Maharashtra Slang Translator</h1>
        <p className="slang-subtitle">Complete City Guide - Tourist-Local Communication Bridge with Regional Variations</p>
        
        <div className="guide-info">
          <h2>How to Use This Guide</h2>
          <p>Each slang entry includes:</p>
          <ul className="guide-features">
            <li><strong>Word/Phrase</strong> (Marathi/Hindi with pronunciation)</li>
            <li><strong>English Translation</strong> (literal meaning)</li>
            <li><strong>Context</strong> (when & where used)</li>
            <li><strong>Tone Variations:</strong> Formal, Casual, Friendly, Humorous</li>
            <li><strong>Regional Usage:</strong> Which cities use this more</li>
            <li><strong>Cultural Note:</strong> Significance & etiquette</li>
            <li><strong>When to Use/Avoid:</strong> Appropriate situations</li>
          </ul>
        </div>
      </div>

      {/* Controls */}
      <div className="slang-controls">
        <div className="search-section">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search slang words, meanings, or contexts..."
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

        <div className="category-filters">
          <label className="filter-label">Category:</label>
          <div className="category-buttons">
            {categories.map(category => (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value)}
                className={`category-button ${selectedCategory === category.value ? 'active' : ''}`}
                title={category.description}
              >
                <span className="category-icon">{category.icon}</span>
                <span className="category-label">{category.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="results-summary">
          <span className="results-count">
            {filteredEntries.length} slang entr{filteredEntries.length !== 1 ? 'ies' : 'y'} found
          </span>
        </div>
      </div>

      {/* Category Overview (when showing all) */}
      {selectedCategory === 'all' && searchTerm === '' && (
        <div className="category-overview">
          <h2>Explore by Category</h2>
          <div className="category-grid">
            {categories.slice(1).map(category => {
              const categoryEntries = slangEntries.filter(e => e.category === category.value);
              return (
                <div 
                  key={category.value} 
                  className="category-card"
                  onClick={() => setSelectedCategory(category.value)}
                >
                  <div className="category-card-icon">{category.icon}</div>
                  <h3 className="category-card-title">{category.label}</h3>
                  <p className="category-card-description">{category.description}</p>
                  <div className="category-card-count">
                    {categoryEntries.length} phrase{categoryEntries.length !== 1 ? 's' : ''}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Slang Entries */}
      {(selectedCategory !== 'all' || searchTerm !== '') && (
        <div className="slang-entries">
          {filteredEntries.length === 0 ? (
            <div className="no-entries">
              <div className="no-entries-icon">🔍</div>
              <h3>No slang entries found</h3>
              <p>Try adjusting your search terms or selecting a different category.</p>
            </div>
          ) : (
            <div className="entries-list">
              {filteredEntries.map((entry, index) => (
                <div key={index} className="slang-entry">
                  <div className="entry-header">
                    <div className="entry-main">
                      <div className="entry-word">
                        <span className="english-word">{entry.englishText}</span>
                        <span className="native-words">
                          <span className="marathi-word">{entry.marathiText}</span>
                          <span className="hindi-word">{entry.hindiText}</span>
                        </span>
                      </div>
                      
                      <div className="entry-pronunciation">
                        <span className="pronunciation-label">Pronunciation:</span>
                        <span className="pronunciation-text">{entry.pronunciation}</span>
                        <button
                          onClick={() => playPronunciation(entry.pronunciation)}
                          className="pronunciation-play"
                          title="Play pronunciation"
                        >
                          🔊
                        </button>
                      </div>

                      {entry.meaning && (
                        <div className="entry-meaning">
                          <span className="meaning-label">Meaning:</span>
                          <span className="meaning-text">{entry.meaning}</span>
                        </div>
                      )}
                    </div>

                    <div className="entry-actions">
                      <span className="category-badge">
                        {getCategoryInfo(entry.category)?.icon} {getCategoryInfo(entry.category)?.label}
                      </span>
                      <button
                        onClick={() => toggleExpanded(entry.englishText)}
                        className="expand-button"
                        title={expandedEntry === entry.englishText ? 'Collapse details' : 'Expand details'}
                      >
                        {expandedEntry === entry.englishText ? '−' : '+'}
                      </button>
                    </div>
                  </div>

                  {expandedEntry === entry.englishText && (
                    <div className="entry-details">
                      {entry.context && (
                        <div className="detail-section">
                          <h4 className="detail-title">Context</h4>
                          <p className="detail-text">{entry.context}</p>
                        </div>
                      )}

                      {entry.culturalSignificance && (
                        <div className="detail-section">
                          <h4 className="detail-title">Cultural Significance</h4>
                          <p className="detail-text">{entry.culturalSignificance}</p>
                        </div>
                      )}

                      {entry.usageFrequency && (
                        <div className="detail-section">
                          <h4 className="detail-title">Usage Frequency</h4>
                          <p className="detail-text">{entry.usageFrequency}</p>
                        </div>
                      )}

                      {entry.toneVariations && (
                        <div className="detail-section">
                          <h4 className="detail-title">Tone Variations</h4>
                          <div className="tone-variations">
                            {Object.entries(entry.toneVariations).map(([tone, variation]) => (
                              <div key={tone} className="tone-variation">
                                <span className="tone-label">{tone.charAt(0).toUpperCase() + tone.slice(1)}:</span>
                                <span className="tone-text">{variation}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {entry.usageExamples && entry.usageExamples.length > 0 && (
                        <div className="detail-section">
                          <h4 className="detail-title">Usage Examples</h4>
                          <ul className="usage-examples">
                            {entry.usageExamples.map((example, idx) => (
                              <li key={idx} className="usage-example">{example}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {entry.regionalVariations && (
                        <div className="detail-section">
                          <h4 className="detail-title">Regional Variations</h4>
                          <div className="regional-variations">
                            {Object.entries(entry.regionalVariations).map(([region, usage]) => (
                              <div key={region} className="regional-variation">
                                <span className="region-label">{region.charAt(0).toUpperCase() + region.slice(1)}:</span>
                                <span className="region-text">{usage}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="usage-guidelines">
                        {entry.whenToUse && (
                          <div className="guideline when-to-use">
                            <span className="guideline-icon">✅</span>
                            <div className="guideline-content">
                              <span className="guideline-label">When to Use:</span>
                              <span className="guideline-text">{entry.whenToUse}</span>
                            </div>
                          </div>
                        )}

                        {entry.whenToAvoid && (
                          <div className="guideline when-to-avoid">
                            <span className="guideline-icon">⚠️</span>
                            <div className="guideline-content">
                              <span className="guideline-label">When to Avoid:</span>
                              <span className="guideline-text">{entry.whenToAvoid}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {entry.culturalNote && (
                        <div className="cultural-note">
                          <span className="cultural-note-icon">💡</span>
                          <div className="cultural-note-content">
                            <span className="cultural-note-label">Cultural Note:</span>
                            <span className="cultural-note-text">{entry.culturalNote}</span>
                          </div>
                        </div>
                      )}

                      {entry.relatedPhrases && entry.relatedPhrases.length > 0 && (
                        <div className="detail-section">
                          <h4 className="detail-title">Related Phrases</h4>
                          <ul className="related-phrases">
                            {entry.relatedPhrases.map((phrase, idx) => (
                              <li key={idx} className="related-phrase">{phrase}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {entry.bargainingFollowUps && entry.bargainingFollowUps.length > 0 && (
                        <div className="detail-section">
                          <h4 className="detail-title">Bargaining Follow-ups</h4>
                          <ul className="bargaining-followups">
                            {entry.bargainingFollowUps.map((followup, idx) => (
                              <li key={idx} className="bargaining-followup">{followup}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quick Stats */}
      {filteredEntries.length > 0 && (
        <div className="slang-stats">
          <h3 className="stats-title">Quick Stats</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-number">{filteredEntries.length}</span>
              <span className="stat-label">Total Entries</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {new Set(filteredEntries.map(e => e.category)).size}
              </span>
              <span className="stat-label">Categories</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {filteredEntries.filter(e => e.regionalVariations && Object.keys(e.regionalVariations).length > 0).length}
              </span>
              <span className="stat-label">With Regional Variations</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {filteredEntries.filter(e => e.toneVariations && Object.keys(e.toneVariations).length > 0).length}
              </span>
              <span className="stat-label">With Tone Variations</span>
            </div>
          </div>
        </div>
      )}

      {/* Cultural Tips */}
      <div className="cultural-tips-section">
        <h3 className="tips-title">Cultural Communication Tips</h3>
        <div className="tips-grid">
          <div className="tip-card">
            <span className="tip-icon">🤝</span>
            <h4 className="tip-title">Respect & Hierarchy</h4>
            <p className="tip-text">Use formal variations with elders and in professional settings. "Ji" suffix shows respect.</p>
          </div>
          <div className="tip-card">
            <span className="tip-icon">🗣️</span>
            <h4 className="tip-title">Regional Awareness</h4>
            <p className="tip-text">Different cities have varying usage patterns. Mumbai is fast-paced, Nashik is spiritual, Kolhapur is traditional.</p>
          </div>
          <div className="tip-card">
            <span className="tip-icon">😊</span>
            <h4 className="tip-title">Friendly Approach</h4>
            <p className="tip-text">Locals appreciate when visitors attempt to use local language. Smile and be respectful.</p>
          </div>
          <div className="tip-card">
            <span className="tip-icon">⚡</span>
            <h4 className="tip-title">Context Matters</h4>
            <p className="tip-text">Same word can have different meanings in different situations. Pay attention to context clues.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlangExplorer;