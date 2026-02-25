import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, MapPin, Loader2, Navigation } from 'lucide-react';
import { getLocationAutocomplete } from '../services/weatherApi';

function LocationSearch({ onLocationSelect }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Debounced search function
  const searchLocations = useCallback(async (searchQuery) => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await getLocationAutocomplete(searchQuery);
      if (data.success !== false) {
        setSuggestions(data.results || []);
      } else {
        setSuggestions([]);
      }
    } catch (err) {
      setError('Failed to fetch locations');
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce effect
  useEffect(() => {
    const timer = setTimeout(() => {
      searchLocations(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, searchLocations]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (location) => {
    const locationName = `${location.name}, ${location.country}`;
    setQuery(locationName);
    setShowSuggestions(false);
    onLocationSelect({
      name: location.name,
      country: location.country,
      region: location.region,
      lat: location.lat,
      lon: location.lon,
    });
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          onLocationSelect({
            name: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            lat: latitude,
            lon: longitude,
          });
          setQuery('Current Location');
          setShowSuggestions(false);
          setLoading(false);
        },
        (err) => {
          setError('Unable to get your location');
          setLoading(false);
        }
      );
    } else {
      setError('Geolocation is not supported');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && suggestions.length > 0) {
      handleSuggestionClick(suggestions[0]);
    }
  };

  return (
    <div className="location-search" ref={containerRef}>
      <div className="search-container">
        <div className="search-icon">
          <Search size={18} />
        </div>
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder="Search city, region, or coordinates..."
          value={query}
          onChange={handleInputChange}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
        />
        {loading && (
          <div className="loading-indicator">
            <Loader2 size={18} className="spin" />
          </div>
        )}
        <button 
          className="location-btn"
          onClick={handleUseCurrentLocation}
          title="Use my location"
        >
          <Navigation size={18} />
        </button>
      </div>

      {showSuggestions && (suggestions.length > 0 || error) && (
        <div className="suggestions-dropdown">
          {error && (
            <div className="suggestion-error">
              {error}
            </div>
          )}
          
          {suggestions.map((location, index) => (
            <button
              key={`${location.name}-${location.lat}-${index}`}
              className="suggestion-item"
              onClick={() => handleSuggestionClick(location)}
            >
              <MapPin size={16} className="suggestion-icon" />
              <div className="suggestion-content">
                <span className="suggestion-name">{location.name}</span>
                <span className="suggestion-region">
                  {location.region && `${location.region}, `}{location.country}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      <style jsx>{`
        .location-search {
          position: relative;
          width: 100%;
          max-width: 400px;
        }

        .search-container {
          position: relative;
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          padding: 4px;
          transition: all 0.2s ease;
        }

        .search-container:focus-within {
          border-color: rgba(99, 102, 241, 0.5);
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .search-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          color: var(--text-tertiary);
        }

        .search-input {
          flex: 1;
          background: transparent;
          border: none;
          padding: 10px 8px;
          color: var(--text-primary);
          font-family: var(--font-primary);
          font-size: 0.875rem;
          outline: none;
        }

        .search-input::placeholder {
          color: var(--text-tertiary);
        }

        .loading-indicator {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          color: var(--accent-primary);
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .location-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: rgba(99, 102, 241, 0.15);
          border: none;
          border-radius: var(--radius-md);
          color: var(--accent-primary-light);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .location-btn:hover {
          background: rgba(99, 102, 241, 0.25);
        }

        .suggestions-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          right: 0;
          background: rgba(18, 24, 41, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          max-height: 300px;
          overflow-y: auto;
          z-index: 100;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
          animation: fadeIn 0.2s ease-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .suggestion-item {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px 16px;
          background: transparent;
          border: none;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          color: var(--text-primary);
          font-family: var(--font-primary);
          cursor: pointer;
          transition: all 0.15s ease;
          text-align: left;
        }

        .suggestion-item:last-child {
          border-bottom: none;
        }

        .suggestion-item:hover {
          background: rgba(99, 102, 241, 0.1);
        }

        .suggestion-icon {
          color: var(--accent-primary);
          flex-shrink: 0;
        }

        .suggestion-content {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .suggestion-name {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .suggestion-region {
          font-size: 0.75rem;
          color: var(--text-tertiary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .suggestion-error {
          padding: 16px;
          text-align: center;
          color: var(--error);
          font-size: 0.875rem;
        }

        @media (max-width: 768px) {
          .location-search {
            max-width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

export default LocationSearch;
