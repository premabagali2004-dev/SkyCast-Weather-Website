// SkyCast Weather Dashboard
// Uses Open-Meteo's free Geocoding and Forecast APIs (no API key required).

const form = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-button');
const statusMessage = document.getElementById('status');
const weatherContent = document.getElementById('weather-content');

const weatherCodes = {
  0: ['Clear sky', '☀️'], 1: ['Mainly clear', '🌤️'], 2: ['Partly cloudy', '⛅'],
  3: ['Overcast', '☁️'], 45: ['Fog', '🌫️'], 48: ['Rime fog', '🌫️'],
  51: ['Light drizzle', '🌦️'], 53: ['Drizzle', '🌦️'], 55: ['Dense drizzle', '🌧️'],
  56: ['Freezing drizzle', '🌧️'], 57: ['Heavy freezing drizzle', '🌧️'],
  61: ['Light rain', '🌦️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'],
  66: ['Freezing rain', '🌧️'], 67: ['Heavy freezing rain', '🌧️'],
  71: ['Light snow', '🌨️'], 73: ['Snow', '🌨️'], 75: ['Heavy snow', '❄️'],
  77: ['Snow grains', '🌨️'], 80: ['Rain showers', '🌦️'], 81: ['Rain showers', '🌧️'],
  82: ['Heavy showers', '⛈️'], 85: ['Snow showers', '🌨️'], 86: ['Heavy snow showers', '❄️'],
  95: ['Thunderstorm', '⛈️'], 96: ['Thunderstorm with hail', '⛈️'], 99: ['Severe thunderstorm', '⛈️']
};

function getWeatherInfo(code) {
  return weatherCodes[code] || ['Weather unavailable', '🌡️'];
}

function setStatus(message, type = '') {
  statusMessage.textContent = message;
  statusMessage.className = `status ${type}`.trim();
}

function formatDate(dateString, options) {
  return new Intl.DateTimeFormat(undefined, options).format(new Date(`${dateString}T12:00:00`));
}

function safeText(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

async function getCoordinates(city) {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.search = new URLSearchParams({ name: city, count: '1', language: 'en', format: 'json' });
  const response = await fetch(url);
  if (!response.ok) throw new Error('Unable to search for that city. Please try again.');
  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error('City not found. Check the spelling and try another city.');
  }
  return data.results[0];
}

async function getForecast(latitude, longitude) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude, longitude,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    timezone: 'auto',
    forecast_days: '6'
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error('Weather service is temporarily unavailable. Please try again later.');
  return response.json();
}

function renderWeather(place, data) {
  const current = data.current;
  const daily = data.daily;
  const [condition, icon] = getWeatherInfo(current.weather_code);
  const city = [place.name, place.admin1, place.country].filter(Boolean)
    .filter((item, index, array) => array.indexOf(item) === index).join(', ');
  const today = formatDate(current.time.slice(0, 10), { weekday: 'long', day: 'numeric', month: 'long' });

  const forecastCards = daily.time.slice(1, 6).map((date, index) => {
    const day = index + 1;
    const [dayCondition, dayIcon] = getWeatherInfo(daily.weather_code[day]);
    return `
      <article class="day-card panel">
        <div class="day-name">${formatDate(date, { weekday: 'short' })}</div>
        <div class="day-date">${formatDate(date, { day: 'numeric', month: 'short' })}</div>
        <div class="day-icon" aria-label="${safeText(dayCondition)}">${dayIcon}</div>
        <div class="day-condition">${safeText(dayCondition)}</div>
        <div class="day-temps"><span>${Math.round(daily.temperature_2m_max[day])}°</span><span class="low">${Math.round(daily.temperature_2m_min[day])}°</span></div>
      </article>`;
  }).join('');

  // Dynamic DOM injection: current conditions and forecast cards are rendered from API data.
  weatherContent.innerHTML = `
    <section class="current panel">
      <div>
        <div class="location-kicker">CURRENT WEATHER</div>
        <h2 class="city-name">${safeText(city)}</h2>
        <div class="local-date">${today}</div>
        <div class="temperature-row">
          <span class="weather-icon" aria-hidden="true">${icon}</span>
          <span class="temperature">${Math.round(current.temperature_2m)}°</span>
        </div>
        <p class="condition">${safeText(condition)}</p>
        <p class="feels">Feels like ${Math.round(current.apparent_temperature)}°C</p>
      </div>
      <div class="current-side">
        <div class="metric"><div class="metric-label"><span class="metric-icon">💧</span>Humidity</div><div class="metric-value">${current.relative_humidity_2m}%</div></div>
        <div class="metric"><div class="metric-label"><span class="metric-icon">💨</span>Wind speed</div><div class="metric-value">${Math.round(current.wind_speed_10m)} km/h</div></div>
        <div class="metric"><div class="metric-label"><span class="metric-icon">🌡️</span>Feels like</div><div class="metric-value">${Math.round(current.apparent_temperature)}°C</div></div>
        <div class="metric"><div class="metric-label"><span class="metric-icon">📍</span>Coordinates</div><div class="metric-value">${Number(place.latitude).toFixed(1)}, ${Number(place.longitude).toFixed(1)}</div></div>
      </div>
    </section>
    <div class="section-heading"><h2>5-day forecast</h2><span>Daily high / low · °C</span></div>
    <section class="forecast" aria-label="Five day weather forecast">${forecastCards}</section>`;
}

async function searchWeather(city) {
  const trimmedCity = city.trim();
  if (!trimmedCity) {
    setStatus('Please enter a city name before searching.', 'error');
    cityInput.focus();
    return;
  }
  if (!/[a-zA-ZÀ-ÿ]/.test(trimmedCity)) {
    setStatus('Please enter a valid city name using letters.', 'error');
    cityInput.focus();
    return;
  }

  searchButton.disabled = true;
  searchButton.textContent = 'Loading…';
  setStatus(`Fetching weather for ${trimmedCity}…`, 'loading');

  try {
    // Async flow: first resolve the city, then fetch its live conditions and forecast.
    const place = await getCoordinates(trimmedCity);
    const weather = await getForecast(place.latitude, place.longitude);
    renderWeather(place, weather);
    setStatus(`Weather updated for ${place.name}.`);
  } catch (error) {
    setStatus(error.message || 'Something went wrong. Please try again.', 'error');
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search <span aria-hidden="true">→</span>';
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  searchWeather(cityInput.value);
});

document.querySelector('[data-city="Bengaluru"]').addEventListener('click', () => {
  cityInput.value = 'Bengaluru';
  searchWeather('Bengaluru');
});
