import { useCallback, useEffect, useState } from "react";
import { Search, MapPin, LocateFixed, Wind, Droplets, Eye, Gauge, Sunrise, Sunset, CloudRain, Cloud, Sun, Moon, CloudSun, CloudSnow, CloudLightning, LoaderCircle, RefreshCw } from "lucide-react";

const weatherInfo = (code, isDay = 1) => {
  if (code === 0) return { label: "Clear sky", Icon: isDay ? Sun : Moon };
  if ([1, 2].includes(code)) return { label: "Partly cloudy", Icon: CloudSun };
  if (code === 3) return { label: "Overcast", Icon: Cloud };
  if ([45, 48].includes(code)) return { label: "Foggy", Icon: Cloud };
  if ([51, 53, 55, 56, 57].includes(code)) return { label: "Drizzle", Icon: CloudRain };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: "Rain", Icon: CloudRain };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: "Snow", Icon: CloudSnow };
  if ([95, 96, 99].includes(code)) return { label: "Thunderstorm", Icon: CloudLightning };
  return { label: "Weather", Icon: CloudSun };
};
const dayName = (date, options = { weekday: "short" }) => new Date(date + "T12:00:00").toLocaleDateString(undefined, options);
const timeLabel = (date) => new Date(date).toLocaleTimeString([], { hour: "numeric" });

export default function App() {
  const [city, setCity] = useState("New Delhi");
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState({ name: "New Delhi", country: "India", latitude: 28.6139, longitude: 77.209 });
  const [weather, setWeather] = useState(null);
  const [unit, setUnit] = useState("celsius");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadWeather = useCallback(async (location) => {
    setBusy(true); setError("");
    try {
      const params = new URLSearchParams({
        latitude: location.latitude, longitude: location.longitude,
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,pressure_msl",
        hourly: "temperature_2m,precipitation_probability,weather_code",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max",
        timezone: "auto", forecast_days: "7"
      });
      const response = await fetch("https://api.open-meteo.com/v1/forecast?" + params);
      if (!response.ok) throw new Error("Weather service is unavailable. Please try again.");
      const data = await response.json();
      setWeather(data); setPlace(location); setCity(location.name);
    } catch (e) { setError(e.message || "Could not load weather."); }
    finally { setBusy(false); }
  }, []);

  useEffect(() => { loadWeather(place); }, []);

  const searchCity = async (e) => {
    e.preventDefault();
    const value = query.trim();
    if (!value) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(value) + "&count=1&language=en&format=json");
      const data = await response.json();
      if (!data.results?.length) throw new Error("We couldn't find that location. Try another city.");
      const p = data.results[0];
      await loadWeather({ name: p.name, country: p.country || p.country_code || "", latitude: p.latitude, longitude: p.longitude });
      setQuery("");
    } catch (e) { setError(e.message); setBusy(false); }
  };

  const locateMe = () => {
    if (!navigator.geolocation) { setError("Location is not supported by this browser."); return; }
    setBusy(true); setError("");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const r = await fetch("https://geocoding-api.open-meteo.com/v1/reverse?latitude=" + coords.latitude + "&longitude=" + coords.longitude + "&language=en&format=json");
        const d = await r.json(); const p = d.results?.[0];
        await loadWeather({ name: p?.name || "Your location", country: p?.country || "", latitude: coords.latitude, longitude: coords.longitude });
      } catch { await loadWeather({ name: "Your location", country: "", latitude: coords.latitude, longitude: coords.longitude }); }
    }, () => { setBusy(false); setError("Location permission was denied. Search for a city instead."); });
  };

  const temp = (value) => Math.round(unit === "celsius" ? value : value * 9 / 5 + 32);
  const degree = unit === "celsius" ? "°C" : "°F";
  const current = weather?.current;
  const info = current ? weatherInfo(current.weather_code, current.is_day) : weatherInfo(0);
  const Icon = info.Icon;
  const hourly = weather?.hourly;
  const startHour = hourly ? hourly.time.findIndex(t => new Date(t).getTime() >= Date.now()) : 0;
  const hourlyItems = hourly && hourly.time.slice(Math.max(0, startHour), Math.max(0, startHour) + 12).map((t, i) => ({ time: t, temp: hourly.temperature_2m[Math.max(0, startHour) + i], code: hourly.weather_code[Math.max(0, startHour) + i], rain: hourly.precipitation_probability[Math.max(0, startHour) + i] }));

  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><CloudSun size={22}/></span> weather<span className="brand-dot">.</span></a>
      <form className="search" onSubmit={searchCity}><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search city or location..." aria-label="Search city"/><button type="submit" disabled={busy || !query.trim()}>Search</button></form>
      <button className="location-btn" onClick={locateMe} disabled={busy}><LocateFixed size={17}/><span>My location</span></button>
    </header>

    {error && <div className="error" role="alert">{error}</div>}
    <section className="heading-row"><div><p className="eyebrow">WEATHER OVERVIEW</p><h1>Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}.</h1><p className="subheading">Here’s what the sky looks like today.</p></div><button className="refresh" onClick={() => loadWeather(place)} disabled={busy}><RefreshCw size={16} className={busy ? "spin" : ""}/> Refresh</button></section>

    {busy && !current ? <div className="loading"><LoaderCircle className="spin" size={30}/> Loading weather...</div> : current && <><section className="hero-grid">
      <article className="current-card">
        <div className="current-top"><div><div className="place"><MapPin size={16}/>{place.name}{place.country ? ", " + place.country : ""}</div><p className="muted">{new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}</p></div><div className="unit-switch"><button className={unit === "celsius" ? "active" : ""} onClick={() => setUnit("celsius")}>°C</button><button className={unit === "fahrenheit" ? "active" : ""} onClick={() => setUnit("fahrenheit")}>°F</button></div></div>
        <div className="current-main"><div><div className="temperature">{temp(current.temperature_2m)}<span>{degree}</span></div><p className="condition">{info.label}</p><p className="feels">Feels like {temp(current.apparent_temperature)}{degree}</p></div><div className="weather-art"><Icon size={100} strokeWidth={1.25}/></div></div>
        <div className="high-low"><span>Today’s forecast</span><strong>H: {temp(weather.daily.temperature_2m_max[0])}{degree}</strong><strong>L: {temp(weather.daily.temperature_2m_min[0])}{degree}</strong></div>
      </article>
      <article className="details-card"><div className="card-heading"><div><p className="eyebrow">RIGHT NOW</p><h2>Weather details</h2></div><span className="live-dot">Live</span></div><div className="metrics">
        <Metric Icon={Wind} label="Wind speed" value={Math.round(current.wind_speed_10m)} unit="km/h"/>
        <Metric Icon={Droplets} label="Humidity" value={current.relative_humidity_2m} unit="%"/>
        <Metric Icon={Gauge} label="Pressure" value={Math.round(current.pressure_msl)} unit="hPa"/>
        <Metric Icon={CloudRain} label="Precipitation" value={current.precipitation} unit="mm"/>
      </div><div className="sun-times"><div><span className="sun-icon rise"><Sunrise size={20}/></span><div><small>Sunrise</small><strong>{timeLabel(weather.daily.sunrise[0])}</strong></div></div><div><span className="sun-icon set"><Sunset size={20}/></span><div><small>Sunset</small><strong>{timeLabel(weather.daily.sunset[0])}</strong></div></div></div></article>
    </section>

    <section className="panel hourly-panel"><div className="section-head"><div><p className="eyebrow">THE NEXT HOURS</p><h2>Hourly forecast</h2></div><span className="section-note">Next 12 hours</span></div><div className="hourly-list">{hourlyItems?.map((h,i) => { const H = weatherInfo(h.code).Icon; return <div className={"hour-item " + (i === 0 ? "now" : "")} key={h.time}><span className="hour-time">{i === 0 ? "Now" : timeLabel(h.time)}</span><H size={24} strokeWidth={1.6}/><strong>{temp(h.temp)}°</strong><span className="rain-chance"><Droplets size={12}/>{h.rain}%</span></div>; })}</div></section>

    <section className="panel weekly-panel"><div className="section-head"><div><p className="eyebrow">PLAN AHEAD</p><h2>7-day forecast</h2></div><span className="section-note">Daily outlook</span></div><div className="week-list">{weather.daily.time.map((d,i) => { const W = weatherInfo(weather.daily.weather_code[i]).Icon; return <div className="day-row" key={d}><span className="day-name">{i === 0 ? "Today" : dayName(d)}</span><W size={23}/><span className="day-condition">{weatherInfo(weather.daily.weather_code[i]).label}</span><div className="temp-range"><strong>{temp(weather.daily.temperature_2m_max[i])}°</strong><div className="range-track"><span style={{left: Math.max(0, (weather.daily.temperature_2m_min[i] + 10) * 2) + "%", width: Math.max(12, (weather.daily.temperature_2m_max[i] - weather.daily.temperature_2m_min[i]) * 2) + "%"}}/></div><span>{temp(weather.daily.temperature_2m_min[i])}°</span></div><span className="uv">UV {weather.daily.uv_index_max[i]}</span></div>; })}</div></section>
    <footer>Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a><span>Made for a clearer day.</span></footer></>}
  </main>;
}

function Metric({ Icon, label, value, unit }) { return <div className="metric"><span className="metric-icon"><Icon size={18}/></span><div><small>{label}</small><strong>{value}<em> {unit}</em></strong></div></div>; }