import { useState, useEffect } from 'react';
import { 
  History, 
  Calendar, 
  Thermometer, 
  Droplets, 
  Wind, 
  Sun,
  Cloud,
  Loader2,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  CloudRain,
  Eye,
  ArrowRight
} from 'lucide-react';
import { getHistoricalWeather, getUnitSymbol, formatDateForApi } from '../services/weatherApi';
import { format, subDays, isValid, parseISO } from 'date-fns';

function HistoricalWeather({ location, coordinates }) {
  const [historical, setHistorical] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [units, setUnits] = useState('m');
  
  // Date range state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [singleDate, setSingleDate] = useState('');
  const [dateMode, setDateMode] = useState('single'); // 'single' or 'range'

  // Initialize with yesterday's date
  useEffect(() => {
    const yesterday = subDays(new Date(), 1);
    const formatted = format(yesterday, 'yyyy-MM-dd');
    setSingleDate(formatted);
    
    const lastWeek = subDays(new Date(), 7);
    setStartDate(format(lastWeek, 'yyyy-MM-dd'));
    setEndDate(formatted);
  }, []);

  const fetchHistorical = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const query = coordinates ? `${coordinates.lat},${coordinates.lon}` : location;
      
      let options = { units };
      
      if (dateMode === 'single' && singleDate) {
        options.historical_date = formatDateForApi(singleDate);
      } else if (dateMode === 'range' && startDate && endDate) {
        options.historical_date_start = formatDateForApi(startDate);
        options.historical_date_end = formatDateForApi(endDate);
      } else {
        throw new Error('Please select a valid date');
      }
      
      const data = await getHistoricalWeather(query, options);
      
      if (data.success === false) {
        throw new Error(data.error?.info || 'Failed to fetch historical data');
      }
      
      setHistorical(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (singleDate || (startDate && endDate)) {
      fetchHistorical();
    }
  }, [location, coordinates, units]);

  const handleSearch = () => {
    fetchHistorical();
  };

  const handleUnitChange = (newUnit) => {
    setUnits(newUnit);
  };

  const getDayName = (dateStr) => {
    try {
      const date = parseISO(dateStr);
      return format(date, 'EEEE, MMMM d, yyyy');
    } catch {
      return dateStr;
    }
  };

  if (loading && !historical) {
    return (
      <div className="loading-container">
        <Loader2 size={48} className="loading-spinner-large" />
        <p>Loading historical data...</p>
      </div>
    );
  }

  const unitSymbols = getUnitSymbol(units);

  return (
    <div className="historical-weather">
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
            <Calendar size={16} />
            <span>Mode:</span>
            <div className="mode-toggle">
              <button 
                className={dateMode === 'single' ? 'active' : ''} 
                onClick={() => setDateMode('single')}
              >
                Single Day
              </button>
              <button 
                className={dateMode === 'range' ? 'active' : ''} 
                onClick={() => setDateMode('range')}
              >
                Date Range
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Date Selection */}
      <div className="date-selection-card">
        <h3>
          <History size={20} />
          Select Date
        </h3>
        
        {dateMode === 'single' ? (
          <div className="date-input-group">
            <label>
              <Calendar size={16} />
              Date
            </label>
            <input
              type="date"
              value={singleDate}
              onChange={(e) => setSingleDate(e.target.value)}
              max={format(subDays(new Date(), 1), 'yyyy-MM-dd')}
            />
          </div>
        ) : (
          <div className="date-range-inputs">
            <div className="date-input-group">
              <label>
                <Calendar size={16} />
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                max={format(subDays(new Date(), 1), 'yyyy-MM-dd')}
              />
            </div>
            <ArrowRight size={20} className="range-arrow" />
            <div className="date-input-group">
              <label>
                <Calendar size={16} />
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                max={format(subDays(new Date(), 1), 'yyyy-MM-dd')}
              />
            </div>
          </div>
        )}
        
        <button className="search-btn" onClick={handleSearch} disabled={loading}>
          {loading ? (
            <Loader2 size={18} className="spin" />
          ) : (
            <Search size={18} />
          )}
          {loading ? 'Loading...' : 'Get Historical Data'}
        </button>
      </div>

      {error && (
        <div className="error-banner">
          <Cloud size={20} />
          {error.includes('not supported') || error.includes('subscription') || error.includes('plan') ? (
            <div className="error-content">
              <p>Historical data requires a paid WeatherStack subscription.</p>
              <p className="error-detail">Current plan: Free (100 calls/month)</p>
              <a 
                href="https://weatherstack.com/pricing" 
                target="_blank" 
                rel="noopener noreferrer"
                className="upgrade-link"
              >
                Upgrade to Standard Plan ($9.99/month)
              </a>
            </div>
          ) : (
            <p>{error}</p>
          )}
        </div>
      )}

      {/* Historical Data Display */}
      {historical && historical.historical && (
        <div className="historical-results">
          <div className="results-header">
            <div className="location-info">
              <h2>{historical.location.name}</h2>
              <p>{historical.location.region}, {historical.location.country}</p>
            </div>
            <div className="results-badge">
              <History size={18} />
              <span>{Object.keys(historical.historical).length} Days</span>
            </div>
          </div>

          <div className="historical-days">
            {Object.entries(historical.historical).map(([date, dayData]) => (
              <div key={date} className="historical-day-card">
                <div className="day-header">
                  <h4>{getDayName(date)}</h4>
                  <div className="day-summary">
                    <span className="avg-temp">
                      Avg: {dayData.avgtemp}{unitSymbols.temp}
                    </span>
                  </div>
                </div>

                <div className="day-stats">
                  <div className="stat-row">
                    <div className="stat-item">
                      <TrendingUp size={18} className="stat-icon high" />
                      <div>
                        <span className="stat-label">Max Temp</span>
                        <span className="stat-value">{dayData.maxtemp}{unitSymbols.temp}</span>
                      </div>
                    </div>
                    <div className="stat-item">
                      <TrendingDown size={18} className="stat-icon low" />
                      <div>
                        <span className="stat-label">Min Temp</span>
                        <span className="stat-value">{dayData.mintemp}{unitSymbols.temp}</span>
                      </div>
                    </div>
                    <div className="stat-item">
                      <Droplets size={18} className="stat-icon humidity" />
                      <div>
                        <span className="stat-label">Avg Humidity</span>
                        <span className="stat-value">{dayData.avghumidity}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="stat-row">
                    <div className="stat-item">
                      <Wind size={18} className="stat-icon wind" />
                      <div>
                        <span className="stat-label">Max Wind</span>
                        <span className="stat-value">{dayData.maxwind}{unitSymbols.speed}</span>
                      </div>
                    </div>
                    <div className="stat-item">
                      <CloudRain size={18} className="stat-icon rain" />
                      <div>
                        <span className="stat-label">Total Precip</span>
                        <span className="stat-value">{dayData.totalprecip}{unitSymbols.precip}</span>
                      </div>
                    </div>
                    <div className="stat-item">
                      <Eye size={18} className="stat-icon visibility" />
                      <div>
                        <span className="stat-label">Avg Visibility</span>
                        <span className="stat-value">{dayData.avgvis}{unitSymbols.visibility}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {dayData.hourly && dayData.hourly.length > 0 && (
                  <div className="hourly-preview">
                    <h5>Hourly Breakdown</h5>
                    <div className="hourly-scroll">
                      {dayData.hourly.slice(0, 12).map((hour, idx) => (
                        <div key={idx} className="hour-mini">
                          <span className="hour-time">{hour.time.slice(-5)}</span>
                          <img 
                            src={hour.weather_icons[0]} 
                            alt={hour.weather_descriptions[0]}
                            className="hour-icon-mini"
                          />
                          <span className="hour-temp-mini">{Math.round(hour.temperature)}°</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {dayData.hourly && dayData.hourly[0] && (
                  <div className="condition-summary">
                    <img 
                      src={dayData.hourly[0].weather_icons[0]} 
                      alt={dayData.hourly[0].weather_descriptions[0]}
                    />
                    <span>{dayData.hourly[0].weather_descriptions[0]}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx>{`
        .historical-weather {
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

        .unit-toggle, .mode-toggle {
          display: flex;
          gap: 4px;
          background: rgba(0, 0, 0, 0.2);
          padding: 4px;
          border-radius: var(--radius-md);
        }

        .unit-toggle button, .mode-toggle button {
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

        .unit-toggle button.active, .mode-toggle button.active {
          background: rgba(99, 102, 241, 0.3);
          color: var(--text-primary);
        }

        .date-selection-card {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-xl);
          padding: 28px;
          margin-bottom: 24px;
        }

        .date-selection-card h3 {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 20px;
        }

        .date-input-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .date-input-group label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8125rem;
          color: var(--text-secondary);
          font-weight: 500;
        }

        .date-input-group input {
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-family: var(--font-primary);
          font-size: 0.9375rem;
          outline: none;
          transition: all 0.2s ease;
        }

        .date-input-group input:focus {
          border-color: rgba(99, 102, 241, 0.5);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .date-range-inputs {
          display: flex;
          align-items: flex-end;
          gap: 16px;
          margin-bottom: 20px;
        }

        .range-arrow {
          color: var(--text-tertiary);
          margin-bottom: 12px;
        }

        .search-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          padding: 14px 24px;
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-tertiary));
          border: none;
          border-radius: var(--radius-md);
          color: white;
          font-family: var(--font-primary);
          font-size: 0.9375rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .search-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(99, 102, 241, 0.4);
        }

        .search-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .error-banner {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: var(--radius-lg);
          color: #ef4444;
          margin-bottom: 24px;
        }

        .historical-results {
          animation: slideUp 0.3s ease-out;
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .results-header {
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

        .results-badge {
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

        .historical-days {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .historical-day-card {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-xl);
          padding: 24px;
          transition: all 0.2s ease;
        }

        .historical-day-card:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.12);
        }

        .day-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }

        .day-header h4 {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .avg-temp {
          padding: 6px 12px;
          background: rgba(99, 102, 241, 0.15);
          border-radius: var(--radius-full);
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--accent-primary-light);
        }

        .day-stats {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .stat-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        @media (max-width: 768px) {
          .stat-row {
            grid-template-columns: 1fr;
          }
        }

        .stat-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          background: rgba(255, 255, 255, 0.03);
          border-radius: var(--radius-md);
        }

        .stat-icon {
          flex-shrink: 0;
        }

        .stat-icon.high {
          color: #f59e0b;
        }

        .stat-icon.low {
          color: #3b82f6;
        }

        .stat-icon.humidity {
          color: #06b6d4;
        }

        .stat-icon.wind {
          color: #8b5cf6;
        }

        .stat-icon.rain {
          color: #6366f1;
        }

        .stat-icon.visibility {
          color: #10b981;
        }

        .stat-item > div {
          display: flex;
          flex-direction: column;
        }

        .stat-label {
          font-size: 0.6875rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-tertiary);
        }

        .stat-value {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .hourly-preview {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
        }

        .hourly-preview h5 {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-secondary);
          margin-bottom: 12px;
        }

        .hourly-scroll {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding: 4px;
        }

        .hour-mini {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          min-width: 60px;
          padding: 10px 8px;
          background: rgba(255, 255, 255, 0.03);
          border-radius: var(--radius-md);
          flex-shrink: 0;
        }

        .hour-time {
          font-size: 0.6875rem;
          color: var(--text-tertiary);
        }

        .hour-icon-mini {
          width: 24px;
          height: 24px;
        }

        .hour-temp-mini {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .condition-summary {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 16px;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.03);
          border-radius: var(--radius-md);
        }

        .condition-summary img {
          width: 32px;
          height: 32px;
        }

        .condition-summary span {
          font-size: 0.9375rem;
          color: var(--text-secondary);
          text-transform: capitalize;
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

        @media (max-width: 768px) {
          .date-range-inputs {
            flex-direction: column;
            align-items: stretch;
          }

          .range-arrow {
            transform: rotate(90deg);
            align-self: center;
          }

          .results-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
          }

          .date-selection-card {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}

export default HistoricalWeather;
