import { useState, useEffect } from 'react';
import { 
  Thermometer, 
  Droplets, 
  Wind, 
  Eye, 
  Gauge, 
  Sun,
  Moon,
  Navigation,
  CloudRain,
  Cloud,
  Loader2,
  RefreshCw,
  MapPin,
  Clock,
  Filter
} from 'lucide-react';
import { getCurrentWeather, getUnitSymbol } from '../services/weatherApi';

function CurrentWeather({ location, coordinates }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [units, setUnits] = useState('m');
  const [refreshing, setRefreshing] = useState(false);

  const fetchWeather = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const query = coordinates ? `${coordinates.lat},${coordinates.lon}` : location;
      const data = await getCurrentWeather(query, { units });
      
      if (data.success === false) {
        throw new Error(data.error?.info || 'Failed to fetch weather data');
      }
      
      setWeather(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [location, coordinates, units]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchWeather();
  };

  const handleUnitChange = (newUnit) => {
    setUnits(newUnit);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Loader2 size={48} className="loading-spinner-large" />
        <p>Loading weather data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <Cloud size={48} />
        <h3>Unable to load weather</h3>
        <p>{error}</p>
        <button className="glass-button" onClick={fetchWeather}>
          Try Again
        </button>
      </div>
    );
  }

  if (!weather) return null;

  const { current, location: locData } = weather;
  const unitSymbols = getUnitSymbol(units);

  const weatherMetrics = [
    { 
      icon: Droplets, 
      label: 'Humidity', 
      value: `${current.humidity}%`,
      subtext: 'Relative humidity'
    },
    { 
      icon: Wind, 
      label: 'Wind', 
      value: `${current.wind_speed} ${unitSymbols.speed}`,
      subtext: `Direction: ${current.wind_dir}`
    },
    { 
      icon: Eye, 
      label: 'Visibility', 
      value: `${current.visibility} ${unitSymbols.visibility}`,
      subtext: 'Clear visibility'
    },
    { 
      icon: Gauge, 
      label: 'Pressure', 
      value: `${current.pressure} ${unitSymbols.pressure}`,
      subtext: 'Atmospheric'
    },
    { 
      icon: CloudRain, 
      label: 'Precipitation', 
      value: `${current.precip} ${unitSymbols.precip}`,
      subtext: 'Last 24 hours'
    },
    { 
      icon: Navigation, 
      label: 'UV Index', 
      value: current.uv_index,
      subtext: getUVDescription(current.uv_index)
    },
  ];

  return (
    <div className="current-weather">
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
        <button 
          className="refresh-btn" 
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw size={16} className={refreshing ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="weather-grid">
        {/* Main Weather Card */}
        <div className="main-weather-card">
          <div className="location-header">
            <MapPin size={20} />
            <div className="location-info">
              <h2>{locData.name}</h2>
              <p>{locData.region}, {locData.country}</p>
            </div>
            <div className="local-time">
              <Clock size={14} />
              <span>{locData.localtime}</span>
            </div>
          </div>

          <div className="weather-main">
            <div className="temperature-section">
              <div className="weather-icon-large">
                <img 
                  src={current.weather_icons[0]} 
                  alt={current.weather_descriptions[0]}
                />
              </div>
              <div className="temperature">
                <span className="temp-value">{current.temperature}</span>
                <span className="temp-unit">{unitSymbols.temp}</span>
              </div>
            </div>
            <div className="weather-description">
              <h3>{current.weather_descriptions[0]}</h3>
              <p>Feels like {current.feelslike}{unitSymbols.temp}</p>
            </div>
          </div>

          <div className="astro-section">
            {current.astro && (
              <>
                <div className="astro-item">
                  <Sun size={18} />
                  <div>
                    <span className="astro-label">Sunrise</span>
                    <span className="astro-value">{current.astro.sunrise}</span>
                  </div>
                </div>
                <div className="astro-item">
                  <Moon size={18} />
                  <div>
                    <span className="astro-label">Sunset</span>
                    <span className="astro-value">{current.astro.sunset}</span>
                  </div>
                </div>
                <div className="astro-item">
                  <Cloud size={18} />
                  <div>
                    <span className="astro-label">Cloud Cover</span>
                    <span className="astro-value">{current.cloudcover}%</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="metrics-grid">
          {weatherMetrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <div key={index} className="metric-card">
                <div className="metric-icon">
                  <Icon size={22} />
                </div>
                <div className="metric-content">
                  <span className="metric-label">{metric.label}</span>
                  <span className="metric-value">{metric.value}</span>
                  <span className="metric-subtext">{metric.subtext}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .current-weather {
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

        .refresh-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-family: var(--font-primary);
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .refresh-btn:hover {
          background: rgba(255, 255, 255, 0.08);
        }

        .refresh-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .weather-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }

        @media (min-width: 1024px) {
          .weather-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        .main-weather-card {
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
          color: var(--accent-primary-light);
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

        .local-time {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: rgba(99, 102, 241, 0.1);
          border-radius: var(--radius-full);
          font-size: 0.8125rem;
          color: var(--accent-primary-light);
        }

        .weather-main {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding: 20px 0;
        }

        .temperature-section {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .weather-icon-large img {
          width: 100px;
          height: 100px;
          filter: drop-shadow(0 4px 20px rgba(0, 0, 0, 0.3));
        }

        .temperature {
          display: flex;
          align-items: flex-start;
        }

        .temp-value {
          font-size: 5rem;
          font-weight: 700;
          line-height: 1;
          background: linear-gradient(135deg, var(--text-primary), var(--text-secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .temp-unit {
          font-size: 1.5rem;
          font-weight: 500;
          color: var(--text-secondary);
          margin-top: 8px;
        }

        .weather-description {
          text-align: center;
        }

        .weather-description h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 4px;
          text-transform: capitalize;
        }

        .weather-description p {
          font-size: 0.9375rem;
          color: var(--text-secondary);
        }

        .astro-section {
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

        .metric-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          background: rgba(99, 102, 241, 0.1);
          border-radius: var(--radius-md);
          color: var(--accent-primary-light);
        }

        .metric-content {
          display: flex;
          flex-direction: column;
          gap: 2px;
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

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          color: var(--text-secondary);
          gap: 16px;
        }

        .loading-spinner-large {
          color: var(--accent-primary);
          animation: spin 1s linear infinite;
        }

        .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
          text-align: center;
          gap: 16px;
          color: var(--text-secondary);
        }

        .error-container h3 {
          color: var(--text-primary);
          font-size: 1.25rem;
        }

        .error-container button {
          margin-top: 8px;
        }
      `}</style>
    </div>
  );
}

function getUVDescription(index) {
  if (index <= 2) return 'Low';
  if (index <= 5) return 'Moderate';
  if (index <= 7) return 'High';
  if (index <= 10) return 'Very High';
  return 'Extreme';
}

export default CurrentWeather;
