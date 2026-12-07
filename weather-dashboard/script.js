"use strict";

// Organized API URLs in one place
const API_CONFIG = {
  GEOCODING_URL: "https://geocoding-api.open-meteo.com/v1/search",
  FORECAST_URL: "https://api.open-meteo.com/v1/forecast"
};

const STORAGE_KEY = "weathernow_last_city";

// Open-Meteo WMO Weather Code Mapping
const WEATHER_CODES = {
  0: { condition: "Clear", description: "Clear sky with bright sunshine.", icon: "☀️" },
  1: { condition: "Mainly Clear", description: "Mostly sunny with minimal clouds.", icon: "🌤️" },
  2: { condition: "Partly Cloudy", description: "Scattered clouds and mild light.", icon: "⛅" },
  3: { condition: "Cloudy", description: "Overcast sky covered by clouds.", icon: "☁️" },
  45: { condition: "Fog", description: "Low visibility due to fog.", icon: "🌫️" },
  48: { condition: "Fog", description: "Depositing rime fog and mist.", icon: "🌫️" },
  51: { condition: "Drizzle", description: "Light intermittent drizzle.", icon: "🌦️" },
  53: { condition: "Drizzle", description: "Moderate drizzle throughout the hour.", icon: "🌦️" },
  55: { condition: "Drizzle", description: "Dense drizzle in the area.", icon: "🌦️" },
  56: { condition: "Drizzle", description: "Light freezing drizzle.", icon: "🌦️" },
  57: { condition: "Drizzle", description: "Dense freezing drizzle.", icon: "🌦️" },
  61: { condition: "Rain", description: "Slight rain showers.", icon: "🌧️" },
  63: { condition: "Rain", description: "Moderate steady rainfall.", icon: "🌧️" },
  65: { condition: "Rain", description: "Heavy rainfall — carry an umbrella.", icon: "🌧️" },
  66: { condition: "Rain", description: "Light freezing rain.", icon: "🌧️" },
  67: { condition: "Rain", description: "Heavy freezing rain.", icon: "🌧️" },
  71: { condition: "Snow", description: "Slight snowfall.", icon: "❄️" },
  73: { condition: "Snow", description: "Moderate snowfall.", icon: "❄️" },
  75: { condition: "Snow", description: "Heavy snowfall expected.", icon: "❄️" },
  77: { condition: "Snow", description: "Light snow grains.", icon: "❄️" },
  80: { condition: "Rain", description: "Brief rain showers.", icon: "🌧️" },
  81: { condition: "Rain", description: "Moderate rain showers.", icon: "🌧️" },
  82: { condition: "Rain", description: "Violent rain showers.", icon: "🌧️" },
  85: { condition: "Snow", description: "Slight snow showers.", icon: "❄️" },
  86: { condition: "Snow", description: "Heavy snow showers.", icon: "❄️" },
  95: { condition: "Thunderstorm", description: "Thunderstorm with lightning.", icon: "⛈️" },
  96: { condition: "Thunderstorm", description: "Thunderstorm with slight hail.", icon: "⛈️" },
  99: { condition: "Thunderstorm", description: "Severe thunderstorm with hail.", icon: "⛈️" }
};

/**
 * Look up a readable condition, description, and icon for a WMO weather code.
 * @param {number} code
 * @returns {{ condition: string, description: string, icon: string }}
 */
function getWeatherInfo(code) {
  return (
    WEATHER_CODES[code] || {
      condition: "Cloudy",
      description: "Current atmospheric conditions.",
      icon: "☁️"
    }
  );
}

/**
 * Search for a city using the Open-Meteo Geocoding API.
 * @param {string} name
 * @returns {Promise<{ name: string, country: string, latitude: number, longitude: number }>}
 */
async function findCity(name) {
  const url = `${API_CONFIG.GEOCODING_URL}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("API_ERROR");
  }

  const data = await response.json();
  if (!data || !Array.isArray(data.results) || data.results.length === 0) {
    throw new Error("CITY_NOT_FOUND");
  }

  const city = data.results[0];
  return {
    name: city.name,
    country: city.country || city.admin1 || "",
    latitude: city.latitude,
    longitude: city.longitude
  };
}

/**
 * Fetch current weather and 5-day daily forecast from Open-Meteo Forecast API.
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<object>}
 */
async function getWeather(lat, lon) {
  const url =
    `${API_CONFIG.FORECAST_URL}?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&forecast_days=5` +
    `&timezone=auto`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("API_ERROR");
  }

  const data = await response.json();
  if (!data || !data.current || !data.daily) {
    throw new Error("API_ERROR");
  }

  return data;
}

/**
 * Format the city's current date and local time safely.
 * @param {string | undefined} timeZone
 * @returns {string}
 */
function formatLocalDateTime(timeZone) {
  const now = new Date();
  try {
    if (timeZone) {
      return new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone
      }).format(now);
    }
  } catch (error) {
    console.warn("Timezone formatting fallback:", error);
  }

  return now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric"
  });
}

/**
 * Render the current weather card from city and weather API data.
 * @param {{ name: string, country: string }} cityInfo
 * @param {object} weatherData
 */
function renderCurrentWeather(cityInfo, weatherData) {
  const emptyState = document.getElementById("empty-state");
  const currentSection = document.getElementById("current-weather-section");
  const cityEl = document.getElementById("current-city");
  const countryEl = document.getElementById("current-country");
  const dateTimeEl = document.getElementById("current-datetime");
  const tempEl = document.getElementById("current-temp");
  const iconEl = document.getElementById("current-icon");
  const conditionEl = document.getElementById("current-condition");
  const descriptionEl = document.getElementById("current-description");

  const weatherInfo = getWeatherInfo(weatherData.current.weather_code);
  const roundedTemp = Math.round(weatherData.current.temperature_2m);

  cityEl.textContent = cityInfo.name;
  countryEl.textContent = cityInfo.country;
  dateTimeEl.textContent = `Local time: ${formatLocalDateTime(weatherData.timezone)}`;
  tempEl.textContent = String(roundedTemp);
  iconEl.textContent = weatherInfo.icon;
  conditionEl.textContent = weatherInfo.condition;
  descriptionEl.textContent = weatherInfo.description;

  emptyState.hidden = true;
  currentSection.hidden = false;
}

/**
 * Render the 5-day forecast cards dynamically using DOM APIs and textContent.
 * @param {object} dailyData
 */
function renderForecast(dailyData) {
  const forecastSection = document.getElementById("forecast-section");
  const forecastGrid = document.getElementById("forecast-grid");

  const dates = Array.isArray(dailyData.time) ? dailyData.time : [];
  const codes = Array.isArray(dailyData.weather_code) ? dailyData.weather_code : [];
  const maxTemps = Array.isArray(dailyData.temperature_2m_max) ? dailyData.temperature_2m_max : [];
  const minTemps = Array.isArray(dailyData.temperature_2m_min) ? dailyData.temperature_2m_min : [];

  const fragment = document.createDocumentFragment();
  const totalDays = Math.min(5, dates.length);

  for (let i = 0; i < totalDays; i += 1) {
    // Anchor YYYY-MM-DD at noon local time to avoid UTC midnight day shifts
    const parsedDate = new Date(`${dates[i]}T12:00:00`);
    const dayName =
      i === 0
        ? "Today"
        : parsedDate.toLocaleDateString("en-US", { weekday: "short" });
    const formattedDate = parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric"
    });

    const weatherInfo = getWeatherInfo(codes[i]);
    const maxTemp = Math.round(maxTemps[i]);
    const minTemp = Math.round(minTemps[i]);

    const card = document.createElement("article");
    card.className = "forecast-card";

    const dayEl = document.createElement("h3");
    dayEl.className = "forecast-day";
    dayEl.textContent = dayName;

    const dateEl = document.createElement("p");
    dateEl.className = "forecast-date";
    dateEl.textContent = formattedDate;

    const iconEl = document.createElement("div");
    iconEl.className = "forecast-icon";
    iconEl.setAttribute("aria-hidden", "true");
    iconEl.textContent = weatherInfo.icon;

    const conditionEl = document.createElement("p");
    conditionEl.className = "forecast-condition";
    conditionEl.textContent = weatherInfo.condition;

    const tempsEl = document.createElement("div");
    tempsEl.className = "forecast-temps";

    const maxEl = document.createElement("span");
    maxEl.className = "temp-max";
    maxEl.textContent = `${maxTemp}°C`;

    const minEl = document.createElement("span");
    minEl.className = "temp-min";
    minEl.textContent = `${minTemp}°C`;

    tempsEl.appendChild(maxEl);
    tempsEl.appendChild(minEl);

    card.appendChild(dayEl);
    card.appendChild(dateEl);
    card.appendChild(iconEl);
    card.appendChild(conditionEl);
    card.appendChild(tempsEl);

    fragment.appendChild(card);
  }

  forecastGrid.replaceChildren(fragment);
  forecastSection.hidden = totalDays === 0;
}

/**
 * Save the last successfully searched city name to LocalStorage.
 * @param {string} cityName
 */
function saveLastCity(cityName) {
  try {
    localStorage.setItem(STORAGE_KEY, cityName);
  } catch (error) {
    console.warn("Unable to save city to LocalStorage:", error);
  }
}

/**
 * Load the last searched city name from LocalStorage safely.
 * @returns {string}
 */
function loadLastCity() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return typeof saved === "string" ? saved.trim() : "";
  } catch (error) {
    console.warn("Unable to read city from LocalStorage:", error);
    return "";
  }
}

/**
 * Update loading and error message UI states.
 * @param {{ isLoading?: boolean, errorText?: string }} state
 */
function setUiStatus({ isLoading = false, errorText = "" }) {
  const searchBtn = document.getElementById("search-btn");
  const loadingMessage = document.getElementById("loading-message");
  const errorMessage = document.getElementById("error-message");

  searchBtn.disabled = isLoading;
  loadingMessage.hidden = !isLoading;

  if (errorText) {
    errorMessage.textContent = errorText;
    errorMessage.hidden = false;
  } else {
    errorMessage.textContent = "";
    errorMessage.hidden = true;
  }
}

/**
 * Coordinate validation, geocoding, weather fetch, rendering, and error handling.
 * @param {string} rawCityName
 */
async function handleSearch(rawCityName) {
  const cityName = rawCityName.trim();

  if (!cityName) {
    setUiStatus({ isLoading: false, errorText: "Please enter a city name." });
    return;
  }

  setUiStatus({ isLoading: true, errorText: "" });

  try {
    const cityInfo = await findCity(cityName);
    const weatherData = await getWeather(cityInfo.latitude, cityInfo.longitude);

    renderCurrentWeather(cityInfo, weatherData);
    renderForecast(weatherData.daily);
    saveLastCity(cityInfo.name);
    setUiStatus({ isLoading: false, errorText: "" });
  } catch (error) {
    let friendlyError = "Unable to load weather information.";

    if (error.message === "CITY_NOT_FOUND") {
      friendlyError = "City not found. Please try another city.";
    } else if (error instanceof TypeError) {
      friendlyError = "Network problem. Please try again.";
    } else if (error.message === "API_ERROR") {
      friendlyError = "Unable to load weather information.";
    }

    setUiStatus({ isLoading: false, errorText: friendlyError });
  }
}

// Initialize listeners and restore last searched city on startup
document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.getElementById("search-form");
  const cityInput = document.getElementById("city-input");

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    handleSearch(cityInput.value);
  });

  const savedCity = loadLastCity();
  if (savedCity) {
    cityInput.value = savedCity;
    handleSearch(savedCity);
  }
});
