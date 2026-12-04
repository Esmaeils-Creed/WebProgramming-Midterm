"use strict";

const test = require("node:test");
const assert = require("node:assert");
const {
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
  localizePlace
} = require("../script.js");

// Every code of Table 1 must map to the label and icon of its group
test("all weather codes from the table map to their group", () => {
  const groups = {
    "icon-clear": [0],
    "icon-partly-cloudy": [1, 2],
    "icon-cloudy": [3],
    "icon-fog": [45, 48],
    "icon-drizzle": [51, 53, 55, 56, 57],
    "icon-rain": [61, 63, 65, 66, 67],
    "icon-snow": [71, 73, 75, 77],
    "icon-showers-rain": [80, 81, 82],
    "icon-showers-snow": [85, 86],
    "icon-thunderstorm": [95, 96, 99]
  };

  Object.entries(groups).forEach(([icon, codes]) => {
    codes.forEach((code) => {
      assert.strictEqual(getWeatherInfo(code).icon, icon, "code " + code);
    });
  });
  assert.strictEqual(Object.keys(WEATHER_CODES).length, 28);
});

test("every weather description is a non-empty text in both languages", () => {
  Object.values(WEATHER_CODES).concat([UNKNOWN_WEATHER]).forEach((info) => {
    assert.match(info.fa, /^[\u0600-\u06FF\s\u200C]+$/);
    assert.match(info.en, /^[A-Za-z\s]+$/);
  });
});

test("rain showers use the requested wording", () => {
  assert.strictEqual(WEATHER_CODES[80].fa, "رگبار باران");
  assert.strictEqual(WEATHER_CODES[85].fa, "رگبار برف");
});

test("a code that is not in the table is reported as unknown", () => {
  [42, 100, -1, undefined, null, "3"].forEach((code) => {
    assert.strictEqual(getWeatherInfo(code), UNKNOWN_WEATHER);
    assert.strictEqual(weatherLabel(code), "نامشخص");
    assert.strictEqual(getWeatherInfo(code).icon, "icon-unknown");
  });
  assert.strictEqual(weatherLabel(80), "رگبار باران");
});

test("both languages define the same texts", () => {
  const faKeys = Object.keys(TRANSLATIONS.fa).sort();
  const enKeys = Object.keys(TRANSLATIONS.en).sort();
  assert.deepStrictEqual(enKeys, faKeys);
  enKeys.forEach((key) => {
    assert.strictEqual(typeof TRANSLATIONS.en[key], "string");
    assert.ok(TRANSLATIONS.en[key].length > 0, key + " is empty in English");
    assert.ok(TRANSLATIONS.fa[key].length > 0, key + " is empty in Persian");
  });
});

test("placeholders are filled in a text", () => {
  assert.strictEqual(fill("a {x} b", "x", 1), "a 1 b");
});

test("a saved city is shown with the name of the current language", () => {
  global.localStorage = { getItem: () => null, setItem: () => {} };
  const stored = {
    latitude: 38.08, longitude: 46.2919,
    names: { fa: { name: "تبریز", country: "ایران" }, en: { name: "Tabriz", country: "Iran" } }
  };
  loadLanguage();
  assert.strictEqual(localizePlace(stored).name, "تبریز");
});

test("numbers are formatted with Persian digits", () => {
  assert.strictEqual(formatNumber(2.7), "۲٫۷");
  assert.strictEqual(formatNumber(89), "۸۹");
  assert.strictEqual(formatNumber(0), "۰");
});

test("Celsius is converted to Fahrenheit", () => {
  assert.strictEqual(toFahrenheit(0), 32);
  assert.strictEqual(toFahrenheit(100), 212);
  assert.strictEqual(toFahrenheit(-40), -40);
  assert.strictEqual(toFahrenheit(2.7), 36.9);
});

test("the weekday name is Persian and Thursday matches the example", () => {
  assert.strictEqual(weekdayName("2026-11-12"), "پنجشنبه");
  assert.match(weekdayName("2026-12-04"), /^[\u0600-\u06FF]+$/);
});

test("temperatures stay in Celsius by default and convert when Fahrenheit is selected", () => {
  // A small localStorage stand-in, so loadUnit can read the saved preference
  const saved = new Map();
  global.localStorage = {
    getItem: (key) => (saved.has(key) ? saved.get(key) : null),
    setItem: (key, value) => saved.set(key, String(value))
  };

  loadUnit();
  assert.deepStrictEqual(convertTemperature(20), { value: 20, unit: "سانتی گراد" });

  saved.set("unit", "F");
  loadUnit();
  assert.deepStrictEqual(convertTemperature(20), { value: 68, unit: "فارنهایت" });
  assert.deepStrictEqual(convertTemperature(2.7), { value: 36.9, unit: "فارنهایت" });

  // An unknown saved value falls back to Celsius
  saved.set("unit", "kelvin");
  loadUnit();
  assert.deepStrictEqual(convertTemperature(20), { value: 20, unit: "سانتی گراد" });
});
