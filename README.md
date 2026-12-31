# WeatherApp

A modern, responsive weather dashboard built with React and Vite. Search for any city, view current conditions, explore the next 12 hours, and check the 7-day outlook.

## Features

- City search powered by Open-Meteo Geocoding
- Optional browser geolocation
- Current temperature, feels-like temperature and condition
- Wind, humidity, pressure and precipitation details
- Hourly forecast with precipitation probability
- Seven-day high/low forecast and UV index
- Celsius / Fahrenheit toggle
- Responsive layout for desktop and mobile
- No API key or account required

## Run locally

Requirements: Node.js 18 or newer.

```bash
git clone https://github.com/naitiksinghnegi/WeatherApp.git
cd WeatherApp
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Data and privacy

Weather and geocoding data are provided by [Open-Meteo](https://open-meteo.com/). Search queries and requested coordinates are sent to Open-Meteo to retrieve forecasts. Browser location is only requested when you select **My location**; the app does not run a backend or store a user account.

## Build

```bash
npm run build
npm run preview
```

## License

MIT — see [LICENSE](LICENSE).