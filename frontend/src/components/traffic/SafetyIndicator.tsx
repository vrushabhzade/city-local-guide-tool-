import React from 'react';
import './SafetyIndicator.css';

interface SafetyIndicatorProps {
  rating: number;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  showDetails?: boolean;
  factors?: {
    roadCondition: number;
    trafficDiscipline: number;
    visibility: number;
    emergencyServices: number;
    crimeRate: number;
    accidentHistory: number;
  };
  riskFactors?: string[];
  safetyTips?: string[];
  className?: string;
}

const SafetyIndicator: React.FC<SafetyIndicatorProps> = ({
  rating,
  size = 'medium',
  showLabel = true,
  showDetails = false,
  factors,
  riskFactors = [],
  safetyTips = [],
  className = ''
}) => {
  const getSafetyLevel = (rating: number): { level: string; color: string; icon: string } => {
    if (rating >= 8) {
      return { level: 'Very Safe', color: 'safety-very-safe', icon: '🟢' };
    } else if (rating >= 6) {
      return { level: 'Safe', color: 'safety-safe', icon: '🟡' };
    } else if (rating >= 4) {
      return { level: 'Moderate', color: 'safety-moderate', icon: '🟠' };
    } else if (rating >= 2) {
      return { level: 'Risky', color: 'safety-risky', icon: '🔴' };
    } else {
      return { level: 'Dangerous', color: 'safety-dangerous', icon: '🚨' };
    }
  };

  const safetyInfo = getSafetyLevel(rating);
  
  const getFactorIcon = (factor: string): string => {
    const icons: Record<string, string> = {
      roadCondition: '🛣️',
      trafficDiscipline: '🚦',
      visibility: '👁️',
      emergencyServices: '🚑',
      crimeRate: '🔒',
      accidentHistory: '📊'
    };
    return icons[factor] || '📋';
  };

  const getFactorLabel = (factor: string): string => {
    const labels: Record<string, string> = {
      roadCondition: 'Road Condition',
      trafficDiscipline: 'Traffic Discipline',
      visibility: 'Visibility',
      emergencyServices: 'Emergency Services',
      crimeRate: 'Crime Rate',
      accidentHistory: 'Accident History'
    };
    return labels[factor] || factor;
  };

  const getFactorColor = (rating: number): string => {
    if (rating >= 8) return 'factor-excellent';
    if (rating >= 6) return 'factor-good';
    if (rating >= 4) return 'factor-fair';
    if (rating >= 2) return 'factor-poor';
    return 'factor-very-poor';
  };

  return (
    <div className={`safety-indicator ${size} ${className}`}>
      <div className={`safety-badge ${safetyInfo.color}`}>
        <span className="safety-icon">{safetyInfo.icon}</span>
        <div className="safety-content">
          <span className="safety-rating">{rating}/10</span>
          {showLabel && <span className="safety-level">{safetyInfo.level}</span>}
        </div>
      </div>

      {showDetails && (
        <div className="safety-details">
          {/* Safety Factors */}
          {factors && (
            <div className="safety-factors">
              <h4 className="factors-title">Safety Factors</h4>
              <div className="factors-grid">
                {Object.entries(factors).map(([factor, value]) => (
                  <div key={factor} className="factor-item">
                    <div className="factor-header">
                      <span className="factor-icon">{getFactorIcon(factor)}</span>
                      <span className="factor-label">{getFactorLabel(factor)}</span>
                    </div>
                    <div className="factor-rating">
                      <div className="factor-bar">
                        <div 
                          className={`factor-fill ${getFactorColor(value)}`}
                          style={{ width: `${(value / 10) * 100}%` }}
                        ></div>
                      </div>
                      <span className="factor-value">{value}/10</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Risk Factors */}
          {riskFactors.length > 0 && (
            <div className="risk-factors">
              <h4 className="risk-title">Risk Factors</h4>
              <ul className="risk-list">
                {riskFactors.map((risk, index) => (
                  <li key={index} className="risk-item">
                    <span className="risk-icon">⚠️</span>
                    <span className="risk-text">{risk}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Safety Tips */}
          {safetyTips.length > 0 && (
            <div className="safety-tips">
              <h4 className="tips-title">Safety Tips</h4>
              <ul className="tips-list">
                {safetyTips.map((tip, index) => (
                  <li key={index} className="tip-item">
                    <span className="tip-icon">💡</span>
                    <span className="tip-text">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Overall Assessment */}
          <div className="safety-assessment">
            <h4 className="assessment-title">Overall Assessment</h4>
            <div className={`assessment-content ${safetyInfo.color}`}>
              <p className="assessment-text">
                {rating >= 8 && "This route has excellent safety conditions with minimal risks. Suitable for all travelers including families and solo travelers."}
                {rating >= 6 && rating < 8 && "This route has good safety conditions with manageable risks. Generally safe for most travelers with basic precautions."}
                {rating >= 4 && rating < 6 && "This route has moderate safety conditions. Exercise caution and follow safety guidelines, especially during night travel."}
                {rating >= 2 && rating < 4 && "This route has elevated safety risks. Consider alternative routes or travel during daylight hours with proper precautions."}
                {rating < 2 && "This route has significant safety concerns. Strongly consider alternative routes or postpone travel if possible."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SafetyIndicator;