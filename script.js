"use strict";

/* Weather condition codes (WMO): one shared mapping for the main card and the forecast cards.
   Each entry has one icon and a description per language. */
const WEATHER_CODES = Object.freeze({
  0: { icon: "icon-clear", fa: "صاف", en: "Clear" },
  1: { icon: "icon-partly-cloudy", fa: "کمی ابری", en: "Partly cloudy" },
  2: { icon: "icon-partly-cloudy", fa: "کمی ابری", en: "Partly cloudy" },
  3: { icon: "icon-cloudy", fa: "ابری", en: "Cloudy" },
  45: { icon: "icon-fog", fa: "مه", en: "Fog" },
  48: { icon: "icon-fog", fa: "مه", en: "Fog" },
  51: { icon: "icon-drizzle", fa: "نم‌نم باران", en: "Drizzle" },
  53: { icon: "icon-drizzle", fa: "نم‌نم باران", en: "Drizzle" },
  55: { icon: "icon-drizzle", fa: "نم‌نم باران", en: "Drizzle" },
  56: { icon: "icon-drizzle", fa: "نم‌نم باران", en: "Drizzle" },
  57: { icon: "icon-drizzle", fa: "نم‌نم باران", en: "Drizzle" },
  61: { icon: "icon-rain", fa: "باران", en: "Rain" },
  63: { icon: "icon-rain", fa: "باران", en: "Rain" },
  65: { icon: "icon-rain", fa: "باران", en: "Rain" },
  66: { icon: "icon-rain", fa: "باران", en: "Rain" },
  67: { icon: "icon-rain", fa: "باران", en: "Rain" },
  71: { icon: "icon-snow", fa: "برف", en: "Snow" },
  73: { icon: "icon-snow", fa: "برف", en: "Snow" },
  75: { icon: "icon-snow", fa: "برف", en: "Snow" },
  77: { icon: "icon-snow", fa: "برف", en: "Snow" },
  80: { icon: "icon-showers-rain", fa: "رگبار باران", en: "Rain showers" },
  81: { icon: "icon-showers-rain", fa: "رگبار باران", en: "Rain showers" },
  82: { icon: "icon-showers-rain", fa: "رگبار باران", en: "Rain showers" },
  85: { icon: "icon-showers-snow", fa: "رگبار برف", en: "Snow showers" },
  86: { icon: "icon-showers-snow", fa: "رگبار برف", en: "Snow showers" },
  95: { icon: "icon-thunderstorm", fa: "رعد و برق", en: "Thunderstorm" },
  96: { icon: "icon-thunderstorm", fa: "رعد و برق", en: "Thunderstorm" },
  99: { icon: "icon-thunderstorm", fa: "رعد و برق", en: "Thunderstorm" }
});

const UNKNOWN_WEATHER = Object.freeze({ fa: "نامشخص", en: "Unknown", icon: "icon-unknown" });

// Returns the Persian label and icon id for a weather code, or the "unknown" entry
function getWeatherInfo(code) {
  return typeof code === "number" && WEATHER_CODES[code] ? WEATHER_CODES[code] : UNKNOWN_WEATHER;
}

// Returns the weather description of a code in the current language
function weatherLabel(code) {
  const info = getWeatherInfo(code);
  return info[language] || t("unknownWeather");
}

// Formats a number with Persian digits and at most one decimal place
function formatNumber(value) {
  return Number(value).toLocaleString(language === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: 1 });
}

// Converts Celsius to Fahrenheit with one decimal place
function toFahrenheit(celsius) {
  return Math.round((celsius * 9 / 5 + 32) * 10) / 10;
}

const LANGUAGE_STORAGE_KEY = "language";
let language = "fa";

const UNIT_STORAGE_KEY = "unit";
let temperatureUnit = "C";

// Reads the saved unit so the choice survives a page reload
function loadUnit() {
  const saved = localStorage.getItem(UNIT_STORAGE_KEY);
  temperatureUnit = saved === "F" ? "F" : "C";
}

// Switches the unit, saves it and re-renders the weather that is already on screen
function toggleUnit() {
  temperatureUnit = temperatureUnit === "C" ? "F" : "C";
  localStorage.setItem(UNIT_STORAGE_KEY, temperatureUnit);
  renderWeather(currentData, currentPlace);
}

// Converts a Celsius value when Fahrenheit is selected and returns its unit label
function convertTemperature(celsius) {
  return temperatureUnit === "F"
    ? { value: toFahrenheit(celsius), unit: t("fahrenheit") }
    : { value: celsius, unit: t("celsius") };
}

// Returns the Persian weekday name for a YYYY-MM-DD date string
function weekdayName(dateString) {
  return new Date(dateString).toLocaleDateString(language === "fa" ? "fa-IR" : "en-US", { weekday: "long" });
}

/* API addresses of the live Open-Meteo service */
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search?name={name}&count=5&language={language}";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7";
const USE_OFFLINE_FIXTURES = false;
const FIXTURE_SEARCH = "data/search.json";
const FIXTURE_FORECAST = "data/forecast.json";

// Every text of the interface, per language
const TRANSLATIONS = Object.freeze({
  fa: {
    title: "آب‌وهوای شهر من",
    subtitle: "نام شهر را وارد کنید تا آب‌وهوای فعلی و پیش‌بینی هفت‌روزه را ببینید.",
    cityLabel: "نام شهر",
    cityPlaceholder: "نام شهر...",
    search: "جست‌وجو",
    recentCities: "شهرهای اخیر",
    searchResults: "نتایج جست‌وجو",
    currentWeather: "آب‌وهوای فعلی",
    feelsLike: "دمای قابل حس",
    humidity: "رطوبت",
    windLabel: "باد",
    forecast: "پیش‌بینی هفت‌روزه",
    today: "امروز",
    unknownWeather: "نامشخص",
    celsius: "سانتی گراد",
    fahrenheit: "فارنهایت",
    humidityUnit: "٪",
    wind: "{value} کیلومتر بر ساعت",
    rainChance: "احتمال بارش",
    rainUnit: "٪",
    emptyQuery: "لطفاً نام شهر را وارد کنید.",
    noCity: "شهری با این نام پیدا نشد.",
    networkError: "ارتباط با سرویس آب‌وهوا برقرار نشد. لطفاً دوباره تلاش کنید.",
    staleData: "داده‌های قدیمی",
    fromCache: "این داده‌ها از حافظهٔ مرورگر و {minutes} دقیقه پیش آمده‌اند.",
    listSeparator: "، ",
    showFahrenheit: "نمایش دما به فارنهایت",
    showCelsius: "نمایش دما به سانتی گراد",
    switchLanguage: "تغییر زبان به انگلیسی"
  },
  en: {
    title: "My City's Weather",
    subtitle: "Enter a city name to see its current weather and the seven-day forecast.",
    cityLabel: "City name",
    cityPlaceholder: "City name...",
    search: "Search",
    recentCities: "Recent cities",
    searchResults: "Search results",
    currentWeather: "Current weather",
    feelsLike: "Feels like",
    humidity: "Humidity",
    windLabel: "Wind",
    forecast: "Seven-day forecast",
    today: "Today",
    unknownWeather: "Unknown",
    celsius: "Celsius",
    fahrenheit: "Fahrenheit",
    humidityUnit: "%",
    wind: "{value} km/h",
    rainChance: "Chance of rain",
    rainUnit: "%",
    emptyQuery: "Please enter a city name.",
    noCity: "No city was found with this name.",
    networkError: "The weather service could not be reached. Please try again.",
    staleData: "Outdated data",
    fromCache: "This data came from the browser cache {minutes} minutes ago.",
    listSeparator: ", ",
    showFahrenheit: "Show temperature in Fahrenheit",
    showCelsius: "Show temperature in Celsius",
    switchLanguage: "Switch language to Persian"
  }
});

// Returns the texts of the currently selected language
function t(key) {
  return TRANSLATIONS[language][key];
}

// Switches between Persian and English, saves the choice and redraws what is on screen
function toggleLanguage() {
  language = language === "fa" ? "en" : "fa";
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch (error) {
    // Storage may be blocked; the language still changes for this visit
  }
  applyLanguage();
  renderRecentCities();
  if (currentData) {
    renderWeather(currentData, currentPlace);
  }
}

// Writes the static texts of the page in the current language and sets the reading direction
function applyLanguage() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === "fa" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel));
  });
  $("language-toggle").textContent = language === "fa" ? "English" : "فارسی";
  $("language-toggle").setAttribute("aria-label", t("switchLanguage"));
}

// Fills a "{name}" placeholder in a text
function fill(text, name, value) {
  return text.replace("{" + name + "}", value);
}

// Fetches a JSON response and throws when the request fails or the status is not OK
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Request failed with status " + response.status);
  }
  return response.json();
}

// Requests the cities matching a name in one language (an empty array when nothing is found)
async function requestCities(name, languageCode) {
  const url = USE_OFFLINE_FIXTURES
    ? FIXTURE_SEARCH
    : GEOCODING_URL.replace("{name}", encodeURIComponent(name)).replace("{language}", languageCode);
  const data = await fetchJson(url);
  return data.results || [];
}

// Searches for a city by name and returns its results in the current language.
// The service only matches names in the requested language, so an English search that finds
// nothing is retried in Persian to accept Persian input as well.
async function searchCity(name) {
  const results = await requestCities(name, language);
  if (results.length > 0 || language !== "en") {
    return results.map((place) => ({ ...place, language }));
  }
  return (await requestCities(name, "fa")).map((place) => ({ ...place, language: "fa" }));
}

// Returns the current weather and seven-day forecast for a location
async function getForecast(latitude, longitude) {
  const url = USE_OFFLINE_FIXTURES
    ? FIXTURE_FORECAST
    : FORECAST_URL.replace("{lat}", latitude).replace("{lon}", longitude);
  return fetchJson(url);
}

/* Cache of forecast responses in localStorage, keyed by coordinates */
const CACHE_TTL = 30 * 60 * 1000;
const CACHE_PREFIX = "weather:";

// Builds the cache key from coordinates so that different spellings of a city share one entry
function cacheKey(latitude, longitude) {
  return CACHE_PREFIX + latitude + ":" + longitude;
}

// Reads a cache entry; returns null when it is missing or unreadable
function readCache(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

// Stores a forecast response together with the time it was received
function writeCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ fetchedAt: Date.now(), data }));
  } catch (error) {
    // Storage may be full or blocked; the weather is still shown without caching
  }
}

// Tells whether a cache entry is younger than 30 minutes
function isCacheFresh(entry, now = Date.now()) {
  return Boolean(entry) && typeof entry.fetchedAt === "number" && now - entry.fetchedAt < CACHE_TTL;
}

/* DOM helpers */
const $ = (id) => document.getElementById(id);

// Shows a message in the message area; type is "info", "error" or "warning"
function showMessage(text, type) {
  const el = $("message");
  el.textContent = text;
  el.className = "message message--" + type;
}

// Clears the message area
function clearMessage() {
  const el = $("message");
  el.textContent = "";
  el.className = "message";
}

// Sets the loading state: the search button is disabled while a request is running
function setLoading(isLoading) {
  $("search-btn").disabled = isLoading;
}

/* Search form: the page never reloads */
function initSearchForm() {
  $("search-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const query = $("city-input").value.trim();
    clearMessage();
    $("city-list").hidden = true;

    if (query === "") {
      showMessage(t("emptyQuery"), "info");
      return;
    }

    setLoading(true);
    try {
      const results = await searchCity(query);
      handleSearchResults(results);
    } catch (error) {
      showMessage(t("networkError"), "error");
    } finally {
      setLoading(false);
    }
  });
}


/* City selection: one result goes straight to the weather, several results are listed */
function handleSearchResults(results) {
  if (results.length === 0) {
    showMessage(t("noCity"), "info");
    return;
  }
  if (results.length === 1) {
    showWeather(localizePlace(results[0]));
    return;
  }
  renderCityList(results);
}

// Builds a button for each result showing its name, province and country
function renderCityList(results) {
  const list = $("city-list");
  list.replaceChildren();

  results.forEach((place) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "city-list__item";

    const name = document.createElement("span");
    name.textContent = place.name;
    button.appendChild(name);

    const region = [place.admin1, place.country].filter(Boolean).join(t("listSeparator"));
    if (region) {
      const details = document.createElement("small");
      details.textContent = region;
      button.appendChild(details);
    }

    button.addEventListener("click", () => {
      list.hidden = true;
      showWeather(localizePlace(place));
    });
    list.appendChild(button);
  });

  list.hidden = false;
}

/* Weather for a chosen city: fresh cache is used directly, older cache is shown while refreshed */
async function showWeather(place) {
  const key = cacheKey(place.latitude, place.longitude);
  const entry = readCache(key);
  clearMessage();

  if (isCacheFresh(entry)) {
    renderWeather(entry.data, place);
    return;
  }

  if (entry) {
    const minutes = Math.round((Date.now() - entry.fetchedAt) / 60000);
    renderWeather(entry.data, place);
    showMessage(fill(t("fromCache"), "minutes", formatNumber(minutes)), "warning");
  }

  setLoading(true);
  try {
    const data = await getForecast(place.latitude, place.longitude);
    writeCache(key, data);
    clearMessage();
    renderWeather(data, place);
  } catch (error) {
    if (entry) {
      // The refresh failed, so the data on screen is old
      showMessage(t("staleData"), "warning");
    } else {
      $("current-weather").hidden = true;
      $("forecast").hidden = true;
      showMessage(t("networkError"), "error");
    }
  } finally {
    setLoading(false);
  }
}

const RECENT_STORAGE_KEY = "recent-cities";
const RECENT_LIMIT = 5;

// Returns the list of recently viewed cities, most recent first
function getRecentCities() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_STORAGE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

// Returns a place with its name, province and country in the current language.
// A city remembers the names it was saved with in each language.
function localizePlace(place) {
  const names = place.names || { [place.language || language]: { name: place.name, country: place.country, admin1: place.admin1 } };
  const current = names[language] || names.fa || Object.values(names)[0];
  return { ...current, latitude: place.latitude, longitude: place.longitude, names };
}

// Moves a city to the front of the recent list, keeping at most five entries
function addRecentCity(place) {
  const saved = getRecentCities().find(
    (city) => city.latitude === place.latitude && city.longitude === place.longitude
  );
  const names = { ...(saved ? saved.names : {}), [language]: { name: place.name, country: place.country, admin1: place.admin1 } };
  const others = getRecentCities().filter(
    (city) => city.latitude !== place.latitude || city.longitude !== place.longitude
  );
  const recent = [{ names, latitude: place.latitude, longitude: place.longitude }, ...others].slice(0, RECENT_LIMIT);
  try {
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recent));
  } catch (error) {
    // Storage may be blocked; the weather still works without the recent list
  }
  return recent;
}

// Shows the recent cities as buttons under the search form
function renderRecentCities() {
  const container = $("recent-cities");
  const recent = getRecentCities();
  container.replaceChildren();

  recent.forEach((city) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "recent-cities__button";
    button.textContent = localizePlace(city).name;
    // The city is already known, so its weather is loaded without a new search
    button.addEventListener("click", () => showWeather(localizePlace(city)));
    container.appendChild(button);
  });

  container.hidden = recent.length === 0;
}

let currentData = null;
let currentPlace = null;

/* Current weather card */
function renderCurrentWeather(current, units, place) {
  $("cw-city").textContent = place.country ? place.name + t("listSeparator") + place.country : place.name;
  const info = getWeatherInfo(current.weather_code);
  $("cw-icon").firstElementChild.setAttribute("href", "#" + info.icon);
  $("cw-description").textContent = weatherLabel(current.weather_code);
  const temperature = convertTemperature(current.temperature_2m);
  const feelsLike = convertTemperature(current.apparent_temperature);
  $("cw-temperature").textContent = formatNumber(temperature.value) + "°";
  $("cw-temperature-unit").textContent = temperature.unit;
  $("cw-feels-like").textContent = formatNumber(feelsLike.value) + "° " + feelsLike.unit;
  $("cw-humidity").textContent = formatNumber(current.relative_humidity_2m) + t("humidityUnit");
  $("cw-wind").textContent = fill(t("wind"), "value", formatNumber(current.wind_speed_10m));

  // Day or night look: only this class is switched, the colors live in style.css
  $("current-weather").classList.toggle("current-weather--night", current.is_day === 0);
  $("current-weather").hidden = false;
  $("unit-toggle").hidden = false;
}

/* Seven-day forecast cards: day i is at index i of every array */
function renderForecast(daily) {
  const container = $("forecast");
  container.replaceChildren();

  daily.time.forEach((date, index) => {
    const info = getWeatherInfo(daily.weather_code[index]);

    const card = document.createElement("div");
    card.className = "forecast__day";

    const name = document.createElement("p");
    name.className = "forecast__day-name";
    name.textContent = index === 0 ? t("today") : weekdayName(date);

    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("class", "forecast__day-icon");
    icon.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#" + info.icon);
    icon.appendChild(use);

    const temps = document.createElement("p");
    temps.className = "forecast__day-temps";
    temps.textContent = formatNumber(convertTemperature(daily.temperature_2m_max[index]).value) + "°";
    const min = document.createElement("small");
    min.textContent = formatNumber(convertTemperature(daily.temperature_2m_min[index]).value) + "°";
    temps.appendChild(min);

    const rain = document.createElement("p");
    rain.className = "forecast__day-rain";
    rain.textContent = t("rainChance");
    const percent = document.createElement("span");
    percent.textContent = formatNumber(daily.precipitation_probability_max[index]) + t("rainUnit");
    rain.appendChild(percent);

    card.append(name, icon, temps, rain);
    container.appendChild(card);
  });

  container.hidden = false;
}

// Fills the main card and the forecast from a forecast response
function renderWeather(data, place) {
  currentData = data;
  currentPlace = place;
  addRecentCity(place);
  renderRecentCities();
  updateUnitToggle();
  renderCurrentWeather(data.current, data.current_units, place);
  renderForecast(data.daily);
}

// Labels the toggle with the unit it will switch to
function updateUnitToggle() {
  $("unit-toggle").textContent = language === "fa"
    ? (temperatureUnit === "C" ? t("fahrenheit") : t("celsius"))
    : (temperatureUnit === "C" ? "°F" : "°C");
  $("unit-toggle").setAttribute("aria-label", temperatureUnit === "C" ? t("showFahrenheit") : t("showCelsius"));
}

// Starts the page once the DOM is ready
// Reads the saved language so the choice survives a page reload
function loadLanguage() {
  const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  language = saved === "en" ? "en" : "fa";
}

function init() {
  loadLanguage();
  applyLanguage();
  loadUnit();
  initSearchForm();
  renderRecentCities();
  $("unit-toggle").addEventListener("click", toggleUnit);
  $("language-toggle").addEventListener("click", toggleLanguage);
}

// In the browser the page is started here; under Node (unit tests) the pure functions are exported instead
if (typeof module === "object" && module.exports) {
  module.exports = {
    WEATHER_CODES,
    UNKNOWN_WEATHER,
    getWeatherInfo,
    weatherLabel,
    TRANSLATIONS,
    fill,
    formatNumber,
    toFahrenheit,
    weekdayName,
    convertTemperature,
    loadUnit,
    loadLanguage,
    localizePlace,
    cacheKey,
    isCacheFresh,
    CACHE_TTL,
    getRecentCities,
    addRecentCity
  };
} else {
  init();
}
