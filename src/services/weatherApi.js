import axios from 'axios';

const API_KEY = '284fc7181c0dce43f97ac913cef4134b';
const BASE_URL = 'https://api.weatherstack.com';

const weatherApi = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for error handling
weatherApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.error) {
      const apiError = error.response.data.error;
      throw new Error(apiError.info || 'Weather API request failed');
    }
    throw new Error('Network error. Please check your connection.');
  }
);

/**
 * Get current weather for a location
 * @param {string} query - Location name, coordinates, or IP
 * @param {Object} options - Additional options
 * @returns {Promise<Object>} Current weather data
 */
export const getCurrentWeather = async (query, options = {}) => {
  const { units = 'm', language = 'en' } = options;
  
  const response = await weatherApi.get('/current', {
    params: {
      access_key: API_KEY,
      query,
      units,
      language,
    },
  });
  
  return response.data;
};

/**
 * Get weather forecast for a location
 * @param {string} query - Location name or coordinates
 * @param {Object} options - Forecast options
 * @returns {Promise<Object>} Forecast data
 */
export const getForecast = async (query, options = {}) => {
  const { 
    units = 'm', 
    language = 'en',
    forecast_days = 7,
    hourly = 0,
    interval = 1 
  } = options;
  
  const response = await weatherApi.get('/forecast', {
    params: {
      access_key: API_KEY,
      query,
      units,
      language,
      forecast_days,
      hourly,
      interval,
    },
  });
  
  return response.data;
};

/**
 * Get historical weather data
 * @param {string} query - Location name or coordinates
 * @param {Object} options - Historical data options
 * @returns {Promise<Object>} Historical weather data
 */
export const getHistoricalWeather = async (query, options = {}) => {
  const { 
    units = 'm', 
    language = 'en',
    historical_date,
    historical_date_start,
    historical_date_end,
    hourly = 0,
    interval = 1 
  } = options;
  
  const params = {
    access_key: API_KEY,
    query,
    units,
    language,
    hourly,
    interval,
  };
  
  // Single date or date range
  if (historical_date) {
    params.historical_date = historical_date;
  } else if (historical_date_start && historical_date_end) {
    params.historical_date_start = historical_date_start;
    params.historical_date_end = historical_date_end;
  }
  
  const response = await weatherApi.get('/historical', {
    params,
  });
  
  return response.data;
};

/**
 * Get marine weather data
 * @param {string} query - Location name or coordinates
 * @param {Object} options - Marine weather options
 * @returns {Promise<Object>} Marine weather data
 */
export const getMarineWeather = async (query, options = {}) => {
  const { 
    units = 'm', 
    language = 'en',
    tide = 0 
  } = options;
  
  const response = await weatherApi.get('/marine', {
    params: {
      access_key: API_KEY,
      query,
      units,
      language,
      tide,
    },
  });
  
  return response.data;
};

/**
 * Get location autocomplete suggestions
 * @param {string} query - Search query
 * @returns {Promise<Object>} Location suggestions
 */
export const getLocationAutocomplete = async (query) => {
  const response = await weatherApi.get('/autocomplete', {
    params: {
      access_key: API_KEY,
      query,
    },
  });
  
  return response.data;
};

/**
 * Get timezone information for a location
 * @param {string} query - Location name or coordinates
 * @returns {Promise<Object>} Timezone data
 */
export const getTimezone = async (query) => {
  const response = await weatherApi.get('/timezone', {
    params: {
      access_key: API_KEY,
      query,
    },
  });
  
  return response.data;
};

/**
 * Bulk request for multiple locations
 * @param {Array<string>} queries - Array of location queries
 * @param {Object} options - Request options
 * @returns {Promise<Object>} Bulk weather data
 */
export const getBulkWeather = async (queries, options = {}) => {
  const { units = 'm', language = 'en' } = options;
  
  const response = await weatherApi.get('/current', {
    params: {
      access_key: API_KEY,
      query: queries.join(';'),
      units,
      language,
    },
  });
  
  return response.data;
};

// Helper function to format date for API
export const formatDateForApi = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper function to get unit symbol
export const getUnitSymbol = (unit) => {
  const symbols = {
    m: { temp: '°C', speed: 'km/h', pressure: 'mb', precip: 'mm', visibility: 'km' },
    s: { temp: '°K', speed: 'km/h', pressure: 'mb', precip: 'mm', visibility: 'km' },
    f: { temp: '°F', speed: 'mph', pressure: 'mb', precip: 'in', visibility: 'mi' },
  };
  return symbols[unit] || symbols.m;
};

// Helper function to get weather condition icon mapping
export const getWeatherIcon = (code) => {
  const iconMap = {
    113: 'sun',           // Sunny/Clear
    116: 'cloud-sun',     // Partly cloudy
    119: 'cloud',         // Cloudy
    122: 'cloud',         // Overcast
    143: 'cloud-fog',     // Mist
    176: 'cloud-rain',    // Patchy rain
    179: 'cloud-snow',    // Patchy snow
    182: 'cloud-snow',    // Patchy sleet
    185: 'cloud-snow',    // Patchy freezing drizzle
    200: 'cloud-lightning', // Thundery outbreaks
    227: 'snow',          // Blowing snow
    230: 'snow',          // Blizzard
    248: 'fog',           // Fog
    260: 'fog',           // Freezing fog
    263: 'cloud-drizzle', // Patchy light drizzle
    266: 'cloud-drizzle', // Light drizzle
    281: 'cloud-drizzle', // Freezing drizzle
    284: 'cloud-drizzle', // Heavy freezing drizzle
    293: 'cloud-rain',    // Patchy light rain
    296: 'cloud-rain',    // Light rain
    299: 'cloud-rain',    // Moderate rain at times
    302: 'cloud-rain',    // Moderate rain
    305: 'cloud-rain',    // Heavy rain at times
    308: 'cloud-rain',    // Heavy rain
    311: 'cloud-rain',    // Light freezing rain
    314: 'cloud-rain',    // Moderate/heavy freezing rain
    317: 'cloud-snow',    // Light sleet
    320: 'cloud-snow',    // Moderate/heavy sleet
    323: 'cloud-snow',    // Patchy light snow
    326: 'cloud-snow',    // Light snow
    329: 'cloud-snow',    // Patchy moderate snow
    332: 'cloud-snow',    // Moderate snow
    335: 'cloud-snow',    // Patchy heavy snow
    338: 'cloud-snow',    // Heavy snow
    350: 'cloud-snow',    // Ice pellets
    353: 'cloud-drizzle', // Light rain shower
    356: 'cloud-rain',    // Moderate/heavy rain shower
    359: 'cloud-rain',    // Torrential rain shower
    362: 'cloud-snow',    // Light sleet showers
    365: 'cloud-snow',    // Moderate/heavy sleet showers
    368: 'cloud-snow',    // Light snow showers
    371: 'cloud-snow',    // Moderate/heavy snow showers
    374: 'cloud-snow',    // Light showers of ice pellets
    377: 'cloud-snow',    // Moderate/heavy showers of ice pellets
    386: 'cloud-lightning', // Patchy light rain with thunder
    389: 'cloud-lightning', // Moderate/heavy rain with thunder
    392: 'cloud-lightning', // Patchy light snow with thunder
    395: 'cloud-lightning', // Moderate/heavy snow with thunder
  };
  
  return iconMap[code] || 'cloud';
};

export default weatherApi;
