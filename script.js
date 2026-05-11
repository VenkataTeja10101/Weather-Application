/* ================================================
   WEATHER APP — script.js
   ------------------------------------------------
   HOW TO ADD YOUR API KEY:
   1. Go to https://openweathermap.org/api
   2. Sign up for a FREE account
   3. Copy your API key from "My API Keys"
   4. Replace the text YOUR_API_KEY_HERE below
      with your actual key (keep the quotes)
   ================================================ */

const API_KEY = "7e96a0e5659457b2ff04f8d93938ab4b";

/* ------------------------------------------------
   WEATHER ICON MAP
   Maps OpenWeatherMap icon codes → emoji
------------------------------------------------ */
const weatherIconMap = {
  "01d": "☀️",  "01n": "🌙",
  "02d": "🌤️", "02n": "🌤️",
  "03d": "🌥️", "03n": "🌥️",
  "04d": "☁️",  "04n": "☁️",
  "09d": "🌧️", "09n": "🌧️",
  "10d": "🌦️", "10n": "🌦️",
  "11d": "⛈️",  "11n": "⛈️",
  "13d": "❄️",  "13n": "❄️",
  "50d": "🌫️", "50n": "🌫️",
};

const DAY_NAMES    = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURLY_TIMES = ["6:00 AM", "9:00 AM", "12:00 PM", "3:00 PM", "6:00 PM", "9:00 PM"];

/* ------------------------------------------------
   DEMO DATA  (shown when no API key is added)
------------------------------------------------ */
const DEMO_DATA = {
  city:       "Madrid",
  temp:       31,
  condition:  "Sunny",
  rainChance: 0,
  icon:       "01d",
  realFeel:   30,
  wind:       0.2,
  uvIndex:    3,
  hourly: [
    { time: "6:00 AM",  temp: 25, icon: "03d" },
    { time: "9:00 AM",  temp: 28, icon: "02d" },
    { time: "12:00 PM", temp: 33, icon: "01d" },
    { time: "3:00 PM",  temp: 34, icon: "01d" },
    { time: "6:00 PM",  temp: 32, icon: "01d" },
    { time: "9:00 PM",  temp: 30, icon: "04d" },
  ],
  forecast: [
    { day: "Today", icon: "01d", condition: "Sunny",  high: 36, low: 22 },
    { day: "Tue",   icon: "01d", condition: "Sunny",  high: 37, low: 21 },
    { day: "Wed",   icon: "01d", condition: "Sunny",  high: 37, low: 21 },
    { day: "Thu",   icon: "04d", condition: "Cloudy", high: 37, low: 21 },
    { day: "Fri",   icon: "04d", condition: "Cloudy", high: 37, low: 21 },
    { day: "Sat",   icon: "10d", condition: "Rainy",  high: 37, low: 21 },
    { day: "Sun",   icon: "11d", condition: "Storm",  high: 37, low: 21 },
  ],
};

/* ------------------------------------------------
   DOM ELEMENT REFERENCES
------------------------------------------------ */
const searchInput  = document.getElementById("searchInput");
const errorMsg     = document.getElementById("errorMsg");
const loadingMsg   = document.getElementById("loadingMsg");
const cityName     = document.getElementById("cityName");
const tempDisplay  = document.getElementById("tempDisplay");
const rainChance   = document.getElementById("rainChance");
const mainIcon     = document.getElementById("mainIcon");
const realFeel     = document.getElementById("realFeel");
const windSpeed    = document.getElementById("windSpeed");
const rainPct      = document.getElementById("rainPct");
const uvIndex      = document.getElementById("uvIndex");
const hourlyGrid   = document.getElementById("hourlyGrid");
const forecastList = document.getElementById("forecastList");
const demoBadge    = document.getElementById("demoBadge");
const navItems     = document.querySelectorAll(".nav-item");

/* ------------------------------------------------
   SIDEBAR NAVIGATION
------------------------------------------------ */
navItems.forEach(item => {
  item.addEventListener("click", () => {
    navItems.forEach(n => n.classList.remove("active"));
    item.classList.add("active");
  });
});

/* ------------------------------------------------
   RENDER WEATHER DATA INTO THE PAGE
------------------------------------------------ */
function renderWeather(data) {
  /* Hero */
  cityName.textContent    = data.city;
  tempDisplay.textContent = data.temp + "°";
  rainChance.textContent  = "Chance of rain: " + data.rainChance + "%";
  mainIcon.textContent    = weatherIconMap[data.icon] || "🌡️";

  /* Air conditions */
  realFeel.textContent  = data.realFeel + "°";
  windSpeed.textContent = data.wind + " km/h";
  rainPct.textContent   = data.rainChance + "%";
  uvIndex.textContent   = data.uvIndex;

  /* Hourly forecast */
  hourlyGrid.innerHTML = "";
  data.hourly.forEach((h, i) => {
    const div = document.createElement("div");
    div.className = "hourly-item";
    div.innerHTML = `
      <span class="hourly-time">${h.time}</span>
      <span class="hourly-icon">${weatherIconMap[h.icon] || "🌡️"}</span>
      <span class="hourly-temp">${h.temp}°</span>
    `;
    hourlyGrid.appendChild(div);
  });

  /* 7-day forecast */
  forecastList.innerHTML = "";
  data.forecast.forEach(day => {
    const row = document.createElement("div");
    row.className = "forecast-row";
    row.innerHTML = `
      <span class="forecast-day">${day.day}</span>
      <span class="forecast-icon">${weatherIconMap[day.icon] || "🌡️"}</span>
      <span class="forecast-condition">${day.condition}</span>
      <span class="forecast-temp">${day.high}<span class="low">/${day.low}</span></span>
    `;
    forecastList.appendChild(row);
  });
}

/* ------------------------------------------------
   FETCH LIVE WEATHER FROM OPENWEATHERMAP
------------------------------------------------ */
async function fetchWeather(city) {
  if (!city.trim()) return;

  /* Show error if no API key added yet */
  if (API_KEY === "YOUR_API_KEY_HERE") {
    errorMsg.textContent = "🔑 Demo mode — add your API key in script.js to get live data";
    demoBadge.style.display = "block";
    return;
  }

  /* Show loading */
  errorMsg.textContent    = "";
  loadingMsg.style.display = "block";

  try {
    /* Call both APIs at the same time */
    const [currentRes, forecastRes] = await Promise.all([
      fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`),
      fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`)
    ]);

    /* Handle city-not-found */
    if (!currentRes.ok) {
      errorMsg.textContent = "City not found. Please try a different name.";
      loadingMsg.style.display = "none";
      return;
    }

    const current  = await currentRes.json();
    const forecast = await forecastRes.json();

    /* ---- Build hourly data (next 6 three-hour slots) ---- */
    const hourly = forecast.list.slice(0, 6).map((item, i) => ({
      time: HOURLY_TIMES[i],
      temp: Math.round(item.main.temp),
      icon: item.weather[0].icon,
    }));

    /* ---- Build 7-day daily forecast ---- */
    const dailyMap = {};
    forecast.list.forEach(item => {
      const dateKey = new Date(item.dt * 1000).toDateString();
      if (!dailyMap[dateKey]) dailyMap[dateKey] = [];
      dailyMap[dateKey].push(item);
    });

    const todayKey     = new Date().toDateString();
    const forecastDays = Object.entries(dailyMap).slice(0, 7).map(([key, items]) => {
      const temps  = items.map(it => it.main.temp);
      const midItem = items[Math.floor(items.length / 2)];
      return {
        day:       key === todayKey ? "Today" : DAY_NAMES[new Date(key).getDay()],
        icon:      midItem.weather[0].icon,
        condition: midItem.weather[0].main,
        high:      Math.round(Math.max(...temps)),
        low:       Math.round(Math.min(...temps)),
      };
    });

    /* ---- Rain chance (max pop in next 3 slots) ---- */
    const rainChancePct = Math.round(
      Math.max(...forecast.list.slice(0, 3).map(r => (r.pop || 0) * 100))
    );

    /* ---- Assemble final data object ---- */
    const data = {
      city:       current.name,
      temp:       Math.round(current.main.temp),
      condition:  current.weather[0].main,
      rainChance: rainChancePct,
      icon:       current.weather[0].icon,
      realFeel:   Math.round(current.main.feels_like),
      wind:       Math.round(current.wind.speed * 3.6 * 10) / 10,
      uvIndex:    3,   /* UV needs a separate paid endpoint; keeping static */
      hourly,
      forecast:   forecastDays,
    };

    renderWeather(data);
    demoBadge.style.display = "none";

  } catch (err) {
    errorMsg.textContent = "Network error. Please check your internet connection.";
  }

  loadingMsg.style.display = "none";
}

/* ------------------------------------------------
   SEARCH ON ENTER KEY
------------------------------------------------ */
searchInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    fetchWeather(this.value.trim());
  }
});

/* ------------------------------------------------
   LOAD DEMO DATA ON STARTUP
------------------------------------------------ */
renderWeather(DEMO_DATA);