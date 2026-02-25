import { useState, useEffect } from 'react';
import { 
  Waves, 
  Wind, 
  Droplets,
  Thermometer,
  Navigation,
  Anchor,
  Fish,
  Sunrise,
  Sunset,
  Cloud,
  Loader2,
  Filter,
  MapPin,
  AlertTriangle,
  Compass,
  Gauge
} from 'lucide-react';
import { getMarineWeather, getUnitSymbol } from '../services/weatherApi';

function MarineWeather({ location, coordinates }) {
  const [marine, setMarine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [units, setUnits] = useState('m');

  const fetchMarine = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const query = coordinates ? `${coordinates.lat},${coordinates.lon}` : location;
      const data = await getMarineWeather(query, { units });
      
      if (data.success === false) {
        throw new Error(data.error?.info || 'Failed to fetch marine data');
      }
      
      setMarine(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarine();
  }, [location, coordinates, units]);

  const handleUnitChange = (newUnit) => {
    setUnits(newUnit);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Loader2 size={48} className="loading-spinner-large" />
        <p>Loading marine weather data...</p>
      </div>
    );
  }

  if (error) {
    const isUpgradeRequired = error.includes('not supported') || error.includes('subscription') || error.includes('plan');
    return (
      <div className="error-container">
        <Waves size={48} />
        <h3>Unable to load marine data</h3>
        {isUpgradeRequired ? (
          <>
            <p>Marine weather data requires a paid WeatherStack subscription.</p>
            <p className="error-detail">Current plan: Free (100 calls/month)</p>
            <a 
              href="https://weatherstack.com/pricing" 
              target="_blank" 
              rel="noopener noreferrer"
              className="upgrade-link"
            >
              Upgrade to Standard Plan ($9.99/month)
            </a>
          </>
        ) : (
          <p>{error}</p>
        )}
        <button className="glass-button" onClick={fetchMarine}>
          Try Again
        </button>
      </div>
    );
  }

  if (!marine) return null;

  const { current, location: locData } = marine;
  const unitSymbols = getUnitSymbol(units);

  // Marine-specific metrics
  const marineMetrics = [
    {
      icon: Waves,
      label: 'Wave Height',
      value: current.wave_height ? `${current.wave_height} m` : 'N/A',
      subtext: 'Swell height',
      alert: current.wave_height > 3
    },
    {
      icon: Wind,
      label: 'Wind Speed',
      value: `${current.wind_speed} ${unitSymbols.speed}`,
      subtext: `Direction: ${current.wind_dir || 'N/A'}`,
      alert: current.wind_speed > 30
    },
    {
      icon: Navigation,
      label: 'Swell Direction',
      value: current.swell_dir || 'N/A',
      subtext: 'Primary swell',
      alert: false
    },
    {
      icon: Droplets,
      label: 'Water Temperature',
      value: current.water_temperature ? `${current.water_temperature}${unitSymbols.temp}` : 'N/A',
      subtext: 'Sea surface temp',
      alert: false
    },
    {
      icon: Gauge,
      label: 'Pressure',
      value: `${current.pressure} ${unitSymbols.pressure}`,
      subtext: 'Atmospheric',
      alert: current.pressure < 1000
    },
    {
      icon: Cloud,
      label: 'Cloud Cover',
      value: `${current.cloudcover}%`,
      subtext: 'Sky coverage',
      alert: false
    },
  ];

  const getSeaCondition = (waveHeight) => {
    if (!waveHeight) return { label: 'Unknown', color: 'neutral' };
    if (waveHeight < 0.5) return { label: 'Calm', color: 'calm' };
    if (waveHeight < 1.25) return { label: 'Smooth', color: 'smooth' };
    if (waveHeight < 2.5) return { label: 'Slight', color: 'slight' };
    if (waveHeight < 4) return { label: 'Moderate', color: 'moderate' };
    if (waveHeight < 6) return { label: 'Rough', color: 'rough' };
    return { label: 'Very Rough', color: 'very-rough' };
  };

  const seaCondition = getSeaCondition(current.wave_height);

  return (
    <div className="marine-weather">
      {/* Filters Bar */}
      <div className="filters-bar">
        <div className="filter-group">
          <Filter size={16} />
          <span>Units:</span>
          <div className="unit-toggle">
            <button 
              className={units === 'm' ? 'active' : ''} 
              onClick={() => handleUnitChange('m')}
            >
              Metric
            </button>
            <button 
              className={units === 'f' ? 'active' : ''} 
              onClick={() => handleUnitChange('f')}
            >
              Imperial
            </button>
          </div>
        </div>
      </div>

      <div className="marine-grid">
        {/* Main Marine Card */}
        <div className="main-marine-card">
          <div className="location-header">
            <MapPin size={20} />
            <div className="location-info">
              <h2>{locData.name}</h2>
              <p>{locData.region}, {locData.country}</p>
            </div>
            <div className="coordinates-badge">
              <Compass size={14} />
              <span>{locData.lat}°, {locData.lon}°</span>
            </div>
          </div>

          <div className="sea-condition-banner">
            <Waves size={48} className={`condition-icon ${seaCondition.color}`} />
            <div className="condition-info">
              <h3>Sea Condition</h3>
              <span className={`condition-badge ${seaCondition.color}`}>
                {seaCondition.label}
              </span>
            </div>
            {current.wave_height && (
              <div className="wave-height-display">
                <span className="wave-value">{current.wave_height}</span>
                <span className="wave-unit">m</span>
              </div>
            )}
          </div>

          <div className="marine-alerts">
            {(current.wave_height > 3 || current.wind_speed > 30) && (
              <div className="alert-card warning">
                <AlertTriangle size={20} />
                <div>
                  <h4>Marine Advisory</h4>
                  <p>
                    {current.wave_height > 3 && 'High waves detected. '}
                    {current.wind_speed > 30 && 'Strong winds reported. '}
                    Exercise caution for maritime activities.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="marine-astro">
            {current.astro && (
              <>
                <div className="astro-item">
                  <Sunrise size={18} />
                  <div>
                    <span className="astro-label">Sunrise</span>
                    <span className="astro-value">{current.astro.sunrise}</span>
                  </div>
                </div>
                <div className="astro-item">
                  <Sunset size={18} />
                  <div>
                    <span className="astro-label">Sunset</span>
                    <span className="astro-value">{current.astro.sunset}</span>
                  </div>
                </div>
                <div className="astro-item">
                  <Anchor size={18} />
                  <div>
                    <span className="astro-label">Moon Phase</span>
                    <span className="astro-value">{current.astro.moon_phase || 'N/A'}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Marine Metrics Grid */}
        <div className="metrics-grid">
          {marineMetrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <div 
                key={index} 
                className={`metric-card ${metric.alert ? 'alert' : ''}`}
              >
                <div className="metric-icon">
                  <Icon size={22} />
                </div>
                <div className="metric-content">
                  <span className="metric-label">{metric.label}</span>
                  <span className="metric-value">{metric.value}</span>
                  <span className="metric-subtext">{metric.subtext}</span>
                </div>
                {metric.alert && (
                  <div className="alert-indicator">
                    <AlertTriangle size={14} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Marine Activity Recommendations */}
      <div className="activity-section">
        <h3>
          <Fish size={20} />
          Activity Recommendations
        </h3>
        <div className="activity-grid">
          <div className={`activity-card ${current.wave_height < 1 ? 'good' : 'poor'}`}>
            <Anchor size={24} />
            <div>
              <span className="activity-name">Boating</span>
              <span className="activity-status">
                {current.wave_height < 1 ? 'Good Conditions' : 'Exercise Caution'}
              </span>
            </div>
          </div>
          <div className={`activity-card ${current.wave_height < 2 && current.wind_speed < 20 ? 'good' : 'poor'}`}>
            <Waves size={24} />
            <div>
              <span className="activity-name">Swimming</span>
              <span className="activity-status">
                {current.wave_height < 2 && current.wind_speed < 20 ? 'Safe' : 'Not Recommended'}
              </span>
            </div>
          </div>
          <div className={`activity-card ${current.wind_speed > 10 && current.wind_speed < 25 ? 'good' : 'poor'}`}>
            <Wind size={24} />
            <div>
              <span className="activity-name">Sailing</span>
              <span className="activity-status">
                {current.wind_speed > 10 && current.wind_speed < 25 ? 'Ideal' : 'Suboptimal'}
              </span>
            </div>
          </div>
          <div className={`activity-card ${current.wave_height > 0.5 && current.wave_height < 3 ? 'good' : 'poor'}`}>
            <Fish size={24} />
            <div>
              <span className="activity-name">Fishing</span>
              <span className="activity-status">
                {current.wave_height > 0.5 && current.wave_height < 3 ? 'Good' : 'Challenging'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .marine-weather {
          animation: fadeIn 0.4s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .filters-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-lg);
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--text-secondary);
          font-size: 0.875rem;
        }

        .unit-toggle {
          display: flex;
          gap: 4px;
          background: rgba(0, 0, 0, 0.2);
          padding: 4px;
          border-radius: var(--radius-md);
        }

        .unit-toggle button {
          padding: 6px 12px;
          background: transparent;
          border: none;
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          font-family: var(--font-primary);
          font-size: 0.8125rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .unit-toggle button.active {
          background: rgba(99, 102, 241, 0.3);
          color: var(--text-primary);
        }

        .marine-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
          margin-bottom: 24px;
        }

        @media (min-width: 1024px) {
          .marine-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        .main-marine-card {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-xl);
          padding: 28px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .location-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          color: var(--accent-secondary);
        }

        .location-info h2 {
          font-size: 1.5rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 4px;
        }

        .location-info p {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .coordinates-badge {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: rgba(6, 182, 212, 0.1);
          border-radius: var(--radius-full);
          font-size: 0.8125rem;
          color: var(--accent-secondary);
        }

        .sea-condition-banner {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 24px;
          background: linear-gradient(135deg, rgba(6, 182, 212, 0.1), rgba(99, 102, 241, 0.1));
          border: 1px solid rgba(6, 182, 212, 0.2);
          border-radius: var(--radius-lg);
        }

        .condition-icon {
          color: var(--accent-secondary);
        }

        .condition-icon.calm {
          color: #10b981;
        }

        .condition-icon.smooth {
          color: #06b6d4;
        }

        .condition-icon.slight {
          color: #3b82f6;
        }

        .condition-icon.moderate {
          color: #f59e0b;
        }

        .condition-icon.rough {
          color: #ef4444;
        }

        .condition-icon.very-rough {
          color: #7c3aed;
        }

        .condition-info {
          flex: 1;
        }

        .condition-info h3 {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-bottom: 8px;
        }

        .condition-badge {
          display: inline-block;
          padding: 6px 14px;
          border-radius: var(--radius-full);
          font-size: 0.9375rem;
          font-weight: 600;
        }

        .condition-badge.calm {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .condition-badge.smooth {
          background: rgba(6, 182, 212, 0.2);
          color: #06b6d4;
        }

        .condition-badge.slight {
          background: rgba(59, 130, 246, 0.2);
          color: #3b82f6;
        }

        .condition-badge.moderate {
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        .condition-badge.rough {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .condition-badge.very-rough {
          background: rgba(124, 58, 246, 0.2);
          color: #a78bfa;
        }

        .wave-height-display {
          text-align: right;
        }

        .wave-value {
          font-size: 3rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1;
        }

        .wave-unit {
          font-size: 1rem;
          color: var(--text-secondary);
        }

        .marine-alerts {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .alert-card {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          border-radius: var(--radius-md);
        }

        .alert-card.warning {
          background: rgba(245, 158, 11, 0.1);
          border: 1px solid rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        .alert-card h4 {
          font-size: 0.9375rem;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .alert-card p {
          font-size: 0.8125rem;
          opacity: 0.9;
        }

        .marine-astro {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
        }

        .astro-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px;
          background: rgba(255, 255, 255, 0.03);
          border-radius: var(--radius-md);
        }

        .astro-item svg {
          color: var(--accent-secondary);
        }

        .astro-item > div {
          display: flex;
          flex-direction: column;
        }

        .astro-label {
          font-size: 0.6875rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-tertiary);
        }

        .astro-value {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }

        @media (min-width: 640px) {
          .metrics-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .metric-card {
          position: relative;
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          padding: 20px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          transition: all 0.2s ease;
        }

        .metric-card:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.12);
          transform: translateY(-2px);
        }

        .metric-card.alert {
          border-color: rgba(245, 158, 11, 0.3);
          background: rgba(245, 158, 11, 0.05);
        }

        .metric-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          background: rgba(6, 182, 212, 0.1);
          border-radius: var(--radius-md);
          color: var(--accent-secondary);
        }

        .metric-content {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
        }

        .metric-label {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-tertiary);
        }

        .metric-value {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .metric-subtext {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .alert-indicator {
          position: absolute;
          top: 12px;
          right: 12px;
          color: #f59e0b;
        }

        .activity-section {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-xl);
          padding: 28px;
        }

        .activity-section h3 {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 20px;
        }

        .activity-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .activity-card {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 20px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-lg);
          transition: all 0.2s ease;
        }

        .activity-card.good {
          border-color: rgba(16, 185, 129, 0.3);
          background: rgba(16, 185, 129, 0.05);
        }

        .activity-card.poor {
          border-color: rgba(239, 68, 68, 0.2);
          background: rgba(239, 68, 68, 0.03);
        }

        .activity-card svg {
          color: var(--text-secondary);
        }

        .activity-card.good svg {
          color: #10b981;
        }

        .activity-card.poor svg {
          color: #ef4444;
        }

        .activity-card > div {
          display: flex;
          flex-direction: column;
        }

        .activity-name {
          font-size: 0.9375rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .activity-status {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }

        .activity-card.good .activity-status {
          color: #10b981;
        }

        .activity-card.poor .activity-status {
          color: #ef4444;
        }

        .loading-container, .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          text-align: center;
          gap: 16px;
          color: var(--text-secondary);
        }

        .loading-spinner-large {
          color: var(--accent-secondary);
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .error-container h3 {
          color: var(--text-primary);
          font-size: 1.25rem;
        }

        @media (max-width: 768px) {
          .marine-astro {
            grid-template-columns: 1fr;
          }

          .sea-condition-banner {
            flex-direction: column;
            text-align: center;
          }

          .wave-height-display {
            text-align: center;
          }

          .activity-section {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}

export default MarineWeather;
