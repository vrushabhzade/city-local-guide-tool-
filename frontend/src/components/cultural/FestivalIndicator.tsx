import React, { useState, useEffect } from 'react';
import { culturalSymbolsService } from '../../services/culturalSymbolsService';
import './FestivalIndicator.css';

interface Festival {
  id: string;
  name: string;
  date: Date;
  duration: number; // days
  region: string;
  significance: string;
  symbols: string[];
  colors: string[];
  activities: string[];
  isActive: boolean;
  isUpcoming: boolean;
}

interface FestivalIndicatorProps {
  region?: string;
  showUpcoming?: boolean;
  maxFestivals?: number;
  layout?: 'horizontal' | 'vertical' | 'compact';
  className?: string;
}

const FestivalIndicator: React.FC<FestivalIndicatorProps> = ({
  region,
  showUpcoming = true,
  maxFestivals = 5,
  layout = 'horizontal',
  className = ''
}) => {
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    loadFestivals();
    const interval = setInterval(() => setCurrentDate(new Date()), 60000); // Update every minute
    return () => clearInterval(interval);
  }, [region]);

  const loadFestivals = () => {
    // Mock festival data - in real app, this would come from an API
    const mockFestivals: Festival[] = [
      {
        id: 'ganesh-chaturthi',
        name: 'Ganesh Chaturthi',
        date: new Date('2024-09-07'),
        duration: 11,
        region: 'All Maharashtra',
        significance: 'Celebration of Lord Ganesha, the remover of obstacles',
        symbols: ['ganesha', 'diya', 'rangoli', 'dhol'],
        colors: ['#FF6B35', '#FFD23F', '#FF4500'],
        activities: ['Processions', 'Cultural Programs', 'Community Gatherings', 'Modak Distribution'],
        isActive: false,
        isUpcoming: false
      },
      {
        id: 'gudi-padwa',
        name: 'Gudi Padwa',
        date: new Date('2024-04-09'),
        duration: 1,
        region: 'All Maharashtra',
        significance: 'Marathi New Year celebration',
        symbols: ['rangoli', 'diya', 'peacock', 'mango'],
        colors: ['#28A745', '#FFD700', '#FF69B4'],
        activities: ['Gudi Hoisting', 'Traditional Meals', 'Rangoli Making', 'Family Gatherings'],
        isActive: false,
        isUpcoming: false
      },
      {
        id: 'diwali',
        name: 'Diwali',
        date: new Date('2024-11-01'),
        duration: 5,
        region: 'All Maharashtra',
        significance: 'Festival of lights celebrating victory of light over darkness',
        symbols: ['diya', 'rangoli', 'fireworks', 'om'],
        colors: ['#FFD700', '#FF4500', '#8B0000'],
        activities: ['Lighting Diyas', 'Fireworks', 'Rangoli Competition', 'Sweet Distribution'],
        isActive: false,
        isUpcoming: true
      },
      {
        id: 'navratri',
        name: 'Navratri',
        date: new Date('2024-10-03'),
        duration: 9,
        region: 'All Maharashtra',
        significance: 'Nine nights dedicated to Goddess Durga',
        symbols: ['temple', 'rangoli', 'peacock', 'dhol'],
        colors: ['#FF1493', '#FFD700', '#32CD32'],
        activities: ['Garba Dance', 'Dandiya Raas', 'Fasting', 'Cultural Programs'],
        isActive: false,
        isUpcoming: true
      },
      {
        id: 'makar-sankranti',
        name: 'Makar Sankranti',
        date: new Date('2024-01-14'),
        duration: 1,
        region: 'All Maharashtra',
        significance: 'Harvest festival marking the transition of sun into Capricorn',
        symbols: ['peacock', 'rangoli', 'coconut', 'rice'],
        colors: ['#FFD700', '#FF4500', '#32CD32'],
        activities: ['Kite Flying', 'Tilgul Distribution', 'Bonfires', 'Traditional Sweets'],
        isActive: false,
        isUpcoming: false
      }
    ];

    // Calculate active and upcoming status
    const processedFestivals = mockFestivals.map(festival => {
      const festivalStart = new Date(festival.date);
      const festivalEnd = new Date(festivalStart);
      festivalEnd.setDate(festivalEnd.getDate() + festival.duration - 1);
      
      const isActive = currentDate >= festivalStart && currentDate <= festivalEnd;
      const isUpcoming = festivalStart > currentDate && 
        (festivalStart.getTime() - currentDate.getTime()) <= (30 * 24 * 60 * 60 * 1000); // Within 30 days

      return {
        ...festival,
        isActive,
        isUpcoming
      };
    });

    // Filter by region if specified
    let filteredFestivals = processedFestivals;
    if (region && region !== 'All Maharashtra') {
      filteredFestivals = processedFestivals.filter(festival => 
        festival.region === 'All Maharashtra' || festival.region === region
      );
    }

    // Sort by relevance (active first, then upcoming, then by date)
    filteredFestivals.sort((a, b) => {
      if (a.isActive && !b.isActive) return -1;
      if (!a.isActive && b.isActive) return 1;
      if (a.isUpcoming && !b.isUpcoming) return -1;
      if (!a.isUpcoming && b.isUpcoming) return 1;
      return a.date.getTime() - b.date.getTime();
    });

    // Limit results
    if (maxFestivals) {
      filteredFestivals = filteredFestivals.slice(0, maxFestivals);
    }

    setFestivals(filteredFestivals);
  };

  const getFestivalSymbols = (symbolIds: string[]) => {
    return symbolIds.map(id => culturalSymbolsService.getSymbolById(id))
      .filter(Boolean)
      .slice(0, 4); // Limit to 4 symbols for display
  };

  const getStatusBadge = (festival: Festival) => {
    if (festival.isActive) {
      return <span className="status-badge active">🎉 Active Now</span>;
    }
    if (festival.isUpcoming) {
      const daysUntil = Math.ceil((festival.date.getTime() - currentDate.getTime()) / (24 * 60 * 60 * 1000));
      return <span className="status-badge upcoming">📅 In {daysUntil} days</span>;
    }
    return null;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (festivals.length === 0) {
    return (
      <div className={`festival-indicator empty ${className}`}>
        <div className="empty-content">
          <span className="empty-icon">🎭</span>
          <p>No festivals found for this region</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`festival-indicator ${layout} ${className}`}>
      <div className="festival-header">
        <h3 className="festival-title">
          {region ? `Festivals in ${region}` : 'Maharashtra Festivals'}
        </h3>
        {showUpcoming && (
          <div className="festival-legend">
            <span className="legend-item active">🎉 Active</span>
            <span className="legend-item upcoming">📅 Upcoming</span>
          </div>
        )}
      </div>

      <div className={`festivals-container ${layout}`}>
        {festivals.map((festival) => (
          <div
            key={festival.id}
            className={`festival-card ${festival.isActive ? 'active' : ''} ${festival.isUpcoming ? 'upcoming' : ''}`}
            style={{
              background: festival.isActive 
                ? `linear-gradient(135deg, ${festival.colors[0]}, ${festival.colors[1] || festival.colors[0]})`
                : undefined,
              borderColor: festival.colors[0]
            }}
          >
            <div className="festival-card-header">
              <div className="festival-info">
                <h4 className="festival-name">{festival.name}</h4>
                <div className="festival-date">
                  {formatDate(festival.date)}
                  {festival.duration > 1 && (
                    <span className="duration"> ({festival.duration} days)</span>
                  )}
                </div>
              </div>
              {getStatusBadge(festival)}
            </div>

            <div className="festival-symbols">
              {getFestivalSymbols(festival.symbols).map((symbol, index) => (
                <span
                  key={index}
                  className="festival-symbol"
                  title={symbol?.name}
                >
                  {symbol?.emoji}
                </span>
              ))}
            </div>

            <p className="festival-significance">{festival.significance}</p>

            <div className="festival-activities">
              <strong>Activities:</strong>
              <div className="activities-list">
                {festival.activities.slice(0, 3).map((activity, index) => (
                  <span key={index} className="activity-tag">{activity}</span>
                ))}
                {festival.activities.length > 3 && (
                  <span className="activity-more">+{festival.activities.length - 3}</span>
                )}
              </div>
            </div>

            <div className="festival-colors">
              <strong>Traditional Colors:</strong>
              <div className="color-palette">
                {festival.colors.map((color, index) => (
                  <div
                    key={index}
                    className="color-swatch"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FestivalIndicator;