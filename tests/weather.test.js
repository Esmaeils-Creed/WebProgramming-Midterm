"use strict";

const test = require("node:test");
const assert = require("node:assert");
const {
  WEATHER_CODES,
  getWeatherInfo,
  formatNumber,
  toFahrenheit,
  weekdayName,
  convertTemperature,
  loadUnit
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

test("every weather label is a non-empty Persian text", () => {
  Object.values(WEATHER_CODES).forEach((info) => {
    assert.match(info.label, /^[\u0600-\u06FF\s\u200C]+$/);
  });
});

test("a code that is not in the table is reported as unknown", () => {
  [42, 100, -1, undefined, null, "3"].forEach((code) => {
    assert.strictEqual(getWeatherInfo(code).label, "نامشخص");
    assert.strictEqual(getWeatherInfo(code).icon, "icon-unknown");
  });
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
  assert.deepStrictEqual(convertTemperature(20), { value: 20, unit: "°C" });

  saved.set("unit", "F");
  loadUnit();
  assert.deepStrictEqual(convertTemperature(20), { value: 68, unit: "°F" });
  assert.deepStrictEqual(convertTemperature(2.7), { value: 36.9, unit: "°F" });

  // An unknown saved value falls back to Celsius
  saved.set("unit", "kelvin");
  loadUnit();
  assert.deepStrictEqual(convertTemperature(20), { value: 20, unit: "°C" });
});
