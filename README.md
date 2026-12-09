# SkyCast — Weather Dashboard

A responsive weather website that searches for a city and displays current weather conditions plus a five-day forecast.

## Features
- Asynchronous JavaScript using `fetch()` and `async/await`
- City lookup using the Open-Meteo Geocoding API
- Real-time current temperature, feels-like temperature, humidity and wind speed
- Weather icons and a five-day high/low forecast
- Dynamic DOM injection from API responses
- Input validation, loading state, and clear error messages
- Responsive layout for mobile and desktop
- No API key or installation required

## Run the project
1. Download and extract `SkyCast_Weather_Project.zip`.
2. Open the extracted `skycast_weather_project` folder in VS Code.
3. Open `index.html` in a browser. Recommended: use the VS Code **Live Server** extension and click **Go Live**.
4. Enter a city name, such as Bengaluru, London, Tokyo, or New York.

An internet connection is required because the site fetches live data from Open-Meteo.

## Project structure
- `index.html` — page structure and search form
- `style.css` — responsive styling
- `script.js` — API requests, validation, error handling and DOM rendering

## APIs used
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Provider: https://open-meteo.com/

## Learning outcomes
This project demonstrates asynchronous API calls, JSON response handling, sequential `await` operations, DOM manipulation, form validation, and user-friendly loading/error states.
