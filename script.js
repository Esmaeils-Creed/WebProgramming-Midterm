"use strict";

/* Weather condition codes (WMO): one shared mapping for the main card and the forecast cards */
const WEATHER_CODES = Object.freeze({
  0: { label: "صاف", icon: "icon-clear" },
  1: { label: "کمی ابری", icon: "icon-partly-cloudy" },
  2: { label: "کمی ابری", icon: "icon-partly-cloudy" },
  3: { label: "ابری", icon: "icon-cloudy" },
  45: { label: "مه", icon: "icon-fog" },
  48: { label: "مه", icon: "icon-fog" },
  51: { label: "نم‌نم باران", icon: "icon-drizzle" },
  53: { label: "نم‌نم باران", icon: "icon-drizzle" },
  55: { label: "نم‌نم باران", icon: "icon-drizzle" },
  56: { label: "نم‌نم باران", icon: "icon-drizzle" },
  57: { label: "نم‌نم باران", icon: "icon-drizzle" },
  61: { label: "باران", icon: "icon-rain" },
  63: { label: "باران", icon: "icon-rain" },
  65: { label: "باران", icon: "icon-rain" },
  66: { label: "باران", icon: "icon-rain" },
  67: { label: "باران", icon: "icon-rain" },
  71: { label: "برف", icon: "icon-snow" },
  73: { label: "برف", icon: "icon-snow" },
  75: { label: "برف", icon: "icon-snow" },
  77: { label: "برف", icon: "icon-snow" },
  80: { label: "رگه‌باران", icon: "icon-showers-rain" },
  81: { label: "رگه‌باران", icon: "icon-showers-rain" },
  82: { label: "رگه‌باران", icon: "icon-showers-rain" },
  85: { label: "رگه‌برف", icon: "icon-showers-snow" },
  86: { label: "رگه‌برف", icon: "icon-showers-snow" },
  95: { label: "رعد و برق", icon: "icon-thunderstorm" },
  96: { label: "رعد و برق", icon: "icon-thunderstorm" },
  99: { label: "رعد و برق", icon: "icon-thunderstorm" }
});

const UNKNOWN_WEATHER = Object.freeze({ label: "نامشخص", icon: "icon-unknown" });

// Returns the Persian label and icon id for a weather code, or the "unknown" entry
function getWeatherInfo(code) {
  return WEATHER_CODES[code] || UNKNOWN_WEATHER;
}

// Formats a number with Persian digits and at most one decimal place
function formatNumber(value) {
  return Number(value).toLocaleString("fa-IR", { maximumFractionDigits: 1 });
}

// Returns the Persian weekday name for a YYYY-MM-DD date string
function weekdayName(dateString) {
  return new Date(dateString).toLocaleDateString("fa-IR", { weekday: "long" });
}
