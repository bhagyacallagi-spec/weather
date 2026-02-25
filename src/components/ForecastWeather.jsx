import { useState, useEffect } from 'react';
import { 
  CalendarDays, 
  Thermometer, 
  Droplets, 
  Wind, 
  Sun,
  CloudRain,
  Cloud,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Umbrella,
  Eye
} from 'lucide-react';
import { getForecast, getUnitSymbol } from '../services/weatherApi';
import { format, parseISO } from 'date-fns';

function ForecastWeather({ location, coordinates }) {
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [units, setUnits] = useState('m');
  const [forecastDays, setForecastDays] = useState(7);
  const [selectedDay, setSelectedDay] = useState(null);

  const fetchForecast = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const query = coordinates ? `${coordinates.lat},${coordinates.lon}` : location;
      const data = await getForecast(query, { 
        units, 
        forecast_days: forecastDays 
      });
      
      if (data.success === false) {
        throw new Error(data.error?.info || 'Failed to fetch forecast data');
      }
      
      setForecast(data);
      // Select first day by default
      const days = Object.keys(data.forecast || {});
      if (days.length > 0 && !selectedDay) {
        setSelectedDay(days[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, [location, coordinates, units, forecastDays]);

  const handleUnitChange = (newUnit) => {
    setUnits(newUnit);
  };

  const handleDaysChange = (days) => {
    setForecastDays(days);
    setSelectedDay(null);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Loader2 size={48} className="loading-spinner-large" />
        <p>Loading forecast data...</p>
      </div>
    );
  }

  if (error) {
    const isUpgradeRequired = error.includes('not supported') || error.includes('subscription') || error.includes('plan');
    return (
      <div className="error-container">
        <Cloud size={48} />
        <h3>Unable to load forecast</h3>
        {isUpgradeRequired ? (
          <>
            <p>Forecast data requires a paid WeatherStack subscription.</p>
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
        <button className="glass-button" onClick={fetchForecast}>
          Try Again
        </button>
      </div>
    );
  }

  if (!forecast || !forecast.forecast) return null;

  const { location: locData, forecast: forecastData } = forecast;
  const forecastDaysList = Object.keys(forecastData);
  const selectedDayData = selectedDay ? forecastData[selectedDay] : null;
  const unitSymbols = getUnitSymbol(units);

  const getDayName = (dateStr) => {
    try {
      const date = parseISO(dateStr);
      return format(date, 'EEEE');
    } catch {
      return dateStr;
    }
  };

  const getShortDate = (dateStr) => {
    try {
      const date = parseISO(dateStr);
      return format(date, 'MMM d');
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="forecast-weather">
      {/* Filters Bar */}
      <div className="filters-bar">
        <div className="filter-groups">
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
          <div className="filter-group">
            <CalendarDays size={16} />
            <span>Days:</span>
            <div className="days-toggle">
              {[3, 7, 14].map(days => (
                <button 
                  key={days}
                  className={forecastDays === days ? 'active' : ''} 
                  onClick={() => handleDaysChange(days)}
                >
                  {days}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Location Header */}
      <div className="location-header-card">
        <div className="location-info">
          <h2>{locData.name}</h2>
          <p>{locData.region}, {locData.country}</p>
        </div>
        <div className="forecast-badge">
          <CalendarDays size={18} />
          <span>{forecastDays}-Day Forecast</span>
        </div>
      </div>

      {/* Days Selector */}
      <div className="days-selector">
        <button 
          className="nav-arrow"
          onClick={() => {
            const currentIndex = forecastDaysList.indexOf(selectedDay);
            if (currentIndex > 0) {
              setSelectedDay(forecastDaysList[currentIndex - 1]);
            }
          }}
          disabled={forecastDaysList.indexOf(selectedDay) === 0}
        >
          <ChevronLeft size={20} />
        </button>
        
        <div className="days-scroll">
          {forecastDaysList.map((day) => {
            const dayData = forecastData[day];
            const isSelected = selectedDay === day;
            
            return (
              <button
                key={day}
                className={`day-card ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedDay(day)}
              >
                <span className="day-name">{getDayName(day)}</span>
                <span className="day-date">{getShortDate(day)}</span>
                <img 
                  src={dayData.hourly[0]?.weather_icons[0]} 
                  alt={dayData.hourly[0]?.weather_descriptions[0]}
                  className="day-icon"
                />
                <div className="day-temps">
                  <span className="max-temp">{Math.round(dayData.maxtemp)}{unitSymbols.temp}</span>
                  <span className="min-temp">{Math.round(dayData.mintemp)}{unitSymbols.temp}</span>
                </div>
              </button>
            );
          })}
        </div>

        <button 
          className="nav-arrow"
          onClick={() => {
            const currentIndex = forecastDaysList.indexOf(selectedDay);
            if (currentIndex < forecastDaysList.length - 1) {
              setSelectedDay(forecastDaysList[currentIndex + 1]);
            }
          }}
          disabled={forecastDaysList.indexOf(selectedDay) === forecastDaysList.length - 1}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Selected Day Details */}
      {selectedDayData && (
        <div className="day-details">
          <div className="details-header">
            <h3>{getDayName(selectedDay)}</h3>
            <p>{getShortDate(selectedDay)}</p>
          </div>

          <div className="details-grid">
            <div className="detail-card temperature-card">
              <div className="detail-header">
                <Thermometer size={20} />
                <span>Temperature</span>
              </div>
              <div className="temp-range">
                <div className="temp-item">
                  <Sun size={24} />
                  <div>
                    <span className="temp-label">High</span>
                    <span className="temp-value">{Math.round(selectedDayData.maxtemp)}{unitSymbols.temp}</span>
                  </div>
                </div>
                <div className="temp-divider" />
                <div className="temp-item">
                  <Cloud size={24} />
                  <div>
                    <span className="temp-label">Low</span>
                    <span className="temp-value">{Math.round(selectedDayData.mintemp)}{unitSymbols.temp}</span>
                  </div>
                </div>
              </div>
              <div className="avg-temp">
                Average: {Math.round(selectedDayData.avgtemp)}{unitSymbols.temp}
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-header">
                <Umbrella size={20} />
                <span>Precipitation</span>
              </div>
              <div className="detail-value">
                {selectedDayData.totalSnowCm > 0 ? (
                  <>
                    <span className="value">{selectedDayData.totalSnowCm} cm</span>
                    <span className="label">Snow</span>
                  </>
                ) : (
                  <>
                    <span className="value">{selectedDayData.hourly[0]?.precip || 0} {unitSymbols.precip}</span>
                    <span className="label">Expected precipitation</span>
                  </>
                )}
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-header">
                <Sun size={20} />
                <span>UV Index</span>
              </div>
              <div className="detail-value">
                <span className="value">{selectedDayData.uv_index || 'N/A'}</span>
                <span className={`uv-badge uv-${getUVLevel(selectedDayData.uv_index)}`}>
                  {getUVDescription(selectedDayData.uv_index)}
                </span>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-header">
                <Eye size={20} />
                <span>Visibility</span>
              </div>
              <div className="detail-value">
                <span className="value">{selectedDayData.hourly[0]?.visibility || 'N/A'}</span>
                <span className="label">{unitSymbols.visibility}</span>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-header">
                <Droplets size={20} />
                <span>Humidity</span>
              </div>
              <div className="detail-value">
                <span className="value">{selectedDayData.hourly[0]?.humidity || 'N/A'}%</span>
                <span className="label">Average humidity</span>
              </div>
            </div>

            <div className="detail-card">
              <div className="detail-header">
                <Wind size={20} />
                <span>Wind</span>
              </div>
              <div className="detail-value">
                <span className="value">{selectedDayData.hourly[0]?.wind_speed || 'N/A'}</span>
                <span className="label">{unitSymbols.speed} {selectedDayData.hourly[0]?.wind_dir || ''}</span>
              </div>
            </div>
          </div>

          {/* Hourly Preview */}
          <div className="hourly-section">
            <h4>Hourly Forecast</h4>
            <div className="hourly-scroll">
              {selectedDayData.hourly.slice(0, 8).map((hour, index) => (
                <div key={index} className="hour-item">
                  <span className="hour-time">{hour.time.slice(-5)}</span>
                  <img 
                    src={hour.weather_icons[0]} 
                    alt={hour.weather_descriptions[0]}
                    className="hour-icon"
                  />
                  <span className="hour-temp">{Math.round(hour.temperature)}{unitSymbols.temp}</span>
                  <div className="hour-precip">
                    <CloudRain size={12} />
                    <span>{hour.precip}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .forecast-weather {
          animation: fadeIn 0.4s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .filters-bar {
          margin-bottom: 24px;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-lg);
        }

        .filter-groups {
          display: flex;
          flex-wrap: wrap;
          gap: 24px;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--text-secondary);
          font-size: 0.875rem;
        }

        .unit-toggle, .days-toggle {
          display: flex;
          gap: 4px;
          background: rgba(0, 0, 0, 0.2);
          padding: 4px;
          border-radius: var(--radius-md);
        }

        .unit-toggle button, .days-toggle button {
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

        .unit-toggle button.active, .days-toggle button.active {
          background: rgba(99, 102, 241, 0.3);
          color: var(--text-primary);
        }

        .location-header-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding: 20px 24px;
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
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

        .forecast-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          background: rgba(99, 102, 241, 0.15);
          border-radius: var(--radius-full);
          color: var(--accent-primary-light);
          font-size: 0.875rem;
          font-weight: 500;
        }

        .days-selector {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
        }

        .nav-arrow {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-full);
          color: var(--text-primary);
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .nav-arrow:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1);
        }

        .nav-arrow:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .days-scroll {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          padding: 4px;
          scroll-behavior: smooth;
          scrollbar-width: none;
          -ms-overflow-style: none;
          flex: 1;
        }

        .days-scroll::-webkit-scrollbar {
          display: none;
        }

        .day-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          min-width: 100px;
          padding: 16px 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .day-card:hover {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.1);
          transform: translateY(-2px);
        }

        .day-card.selected {
          background: rgba(99, 102, 241, 0.15);
          border-color: rgba(99, 102, 241, 0.4);
          box-shadow: 0 4px 20px rgba(99, 102, 241, 0.2);
        }

        .day-name {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--text-primary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .day-date {
          font-size: 0.75rem;
          color: var(--text-tertiary);
        }

        .day-icon {
          width: 40px;
          height: 40px;
        }

        .day-temps {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }

        .max-temp {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .min-temp {
          font-size: 0.875rem;
          color: var(--text-tertiary);
        }

        .day-details {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-xl);
          padding: 28px;
          animation: slideUp 0.3s ease-out;
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .details-header {
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }

        .details-header h3 {
          font-size: 1.375rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 4px;
        }

        .details-header p {
          font-size: 0.9375rem;
          color: var(--text-secondary);
        }

        .details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 28px;
        }

        .detail-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-lg);
          padding: 20px;
          transition: all 0.2s ease;
        }

        .detail-card:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.1);
        }

        .temperature-card {
          grid-column: span 2;
        }

        @media (max-width: 768px) {
          .temperature-card {
            grid-column: span 1;
          }
        }

        .detail-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
          color: var(--text-secondary);
          font-size: 0.875rem;
        }

        .temp-range {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 16px;
        }

        .temp-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .temp-item svg {
          color: var(--accent-secondary);
        }

        .temp-item > div {
          display: flex;
          flex-direction: column;
        }

        .temp-label {
          font-size: 0.75rem;
          color: var(--text-tertiary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .temp-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .temp-divider {
          width: 1px;
          height: 50px;
          background: rgba(255, 255, 255, 0.1);
        }

        .avg-temp {
          padding-top: 16px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          font-size: 0.9375rem;
          color: var(--text-secondary);
        }

        .detail-value {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-value .value {
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .detail-value .label {
          font-size: 0.8125rem;
          color: var(--text-tertiary);
        }

        .uv-badge {
          display: inline-flex;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          width: fit-content;
        }

        .uv-low {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .uv-moderate {
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        .uv-high {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .uv-extreme {
          background: rgba(139, 92, 246, 0.2);
          color: #8b5cf6;
        }

        .hourly-section {
          padding-top: 24px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
        }

        .hourly-section h4 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 16px;
        }

        .hourly-scroll {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          padding: 4px;
          scroll-behavior: smooth;
        }

        .hour-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          min-width: 70px;
          padding: 16px 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-md);
          flex-shrink: 0;
        }

        .hour-time {
          font-size: 0.75rem;
          color: var(--text-tertiary);
        }

        .hour-icon {
          width: 32px;
          height: 32px;
        }

        .hour-temp {
          font-size: 0.9375rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .hour-precip {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.6875rem;
          color: var(--accent-secondary);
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
          color: var(--accent-primary);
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
          .location-header-card {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
          }

          .filter-groups {
            flex-direction: column;
            gap: 12px;
          }

          .day-details {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}

function getUVLevel(index) {
  if (!index || index <= 2) return 'low';
  if (index <= 5) return 'moderate';
  if (index <= 7) return 'high';
  return 'extreme';
}

function getUVDescription(index) {
  if (!index) return 'N/A';
  if (index <= 2) return 'Low';
  if (index <= 5) return 'Moderate';
  if (index <= 7) return 'High';
  if (index <= 10) return 'Very High';
  return 'Extreme';
}

export default ForecastWeather;
