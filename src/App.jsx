import { useState } from 'react';
import Navigation from './components/Navigation';
import CurrentWeather from './components/CurrentWeather';
import ForecastWeather from './components/ForecastWeather';
import HistoricalWeather from './components/HistoricalWeather';
import MarineWeather from './components/MarineWeather';
import LocationSearch from './components/LocationSearch';

function App() {
  const [activeTab, setActiveTab] = useState('current');
  const [selectedLocation, setSelectedLocation] = useState('London');
  const [coordinates, setCoordinates] = useState(null);

  const handleLocationSelect = (location) => {
    setSelectedLocation(location.name);
    if (location.lat && location.lon) {
      setCoordinates({ lat: location.lat, lon: location.lon });
    }
  };

  const renderContent = () => {
    const props = {
      location: selectedLocation,
      coordinates,
    };

    switch (activeTab) {
      case 'current':
        return <CurrentWeather {...props} />;
      case 'forecast':
        return <ForecastWeather {...props} />;
      case 'historical':
        return <HistoricalWeather {...props} />;
      case 'marine':
        return <MarineWeather {...props} />;
      default:
        return <CurrentWeather {...props} />;
    }
  };

  return (
    <div className="app">
      <div className="app-background" />
      
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="main-content">
        <div className="container">
          <header className="app-header">
            <div className="header-content">
              <div className="header-title">
                <h1>Weather Intelligence</h1>
                <p>Real-time weather data powered by WeatherStack</p>
              </div>
              <LocationSearch onLocationSelect={handleLocationSelect} />
            </div>
          </header>

          <div className="content-wrapper">
            {renderContent()}
          </div>
        </div>
      </main>

      <style jsx>{`
        .app {
          min-height: 100vh;
          position: relative;
        }

        .main-content {
          padding-top: 80px;
          padding-bottom: 40px;
          min-height: 100vh;
        }

        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 24px;
        }

        .app-header {
          margin-bottom: 32px;
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 24px;
          flex-wrap: wrap;
        }

        .header-title h1 {
          font-size: 2rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 8px;
          letter-spacing: -0.02em;
        }

        .header-title p {
          font-size: 0.875rem;
          color: var(--text-secondary);
          font-weight: 400;
        }

        .content-wrapper {
          animation: fadeIn 0.4s ease-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 768px) {
          .main-content {
            padding-top: 72px;
          }

          .header-content {
            flex-direction: column;
            align-items: stretch;
          }

          .header-title h1 {
            font-size: 1.5rem;
          }

          .container {
            padding: 0 16px;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
