"use strict";

const test = require("node:test");
const assert = require("node:assert");

// A minimal localStorage replacement, installed before script.js is loaded
const storage = new Map();
global.localStorage = {
  getItem: (key) => (storage.has(key) ? storage.get(key) : null),
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: (key) => storage.delete(key)
};

const {
  cacheKey,
  isCacheFresh,
  getRecentCities,
  addRecentCity,
  localizePlace
} = require("../script.js");

const MINUTE = 60 * 1000;

test("the cache key is built from coordinates", () => {
  assert.strictEqual(cacheKey(38.08, 46.2919), "weather:38.08:46.2919");
  assert.strictEqual(cacheKey(38.08, 46.2919), cacheKey(38.08, 46.2919));
  assert.notStrictEqual(cacheKey(38.08, 46.2919), cacheKey(36.44, 47.88));
});

test("an entry is fresh for less than 30 minutes", () => {
  const now = 1_000_000_000_000;
  assert.strictEqual(isCacheFresh({ fetchedAt: now }, now), true);
  assert.strictEqual(isCacheFresh({ fetchedAt: now - 29 * MINUTE }, now), true);
  assert.strictEqual(isCacheFresh({ fetchedAt: now - 31 * MINUTE }, now), false);
});

test("missing or damaged entries are never fresh", () => {
  assert.strictEqual(isCacheFresh(null), false);
  assert.strictEqual(isCacheFresh(undefined), false);
  assert.strictEqual(isCacheFresh({ data: {} }), false);
  assert.strictEqual(isCacheFresh({ fetchedAt: "yesterday" }), false);
});

test("the recent list keeps at most five cities, newest first", () => {
  storage.clear();
  ["A", "B", "C", "D", "E", "F"].forEach((name, index) => {
    addRecentCity({ name, latitude: index, longitude: index });
  });
  assert.deepStrictEqual(getRecentCities().map(localizePlace).map((city) => city.name), ["F", "E", "D", "C", "B"]);
});

test("viewing a city again moves it to the front without duplicating it", () => {
  storage.clear();
  addRecentCity({ name: "A", latitude: 1, longitude: 1 });
  addRecentCity({ name: "B", latitude: 2, longitude: 2 });
  addRecentCity({ name: "A again", latitude: 1, longitude: 1 });
  assert.deepStrictEqual(getRecentCities().map(localizePlace).map((city) => city.name), ["A again", "B"]);
});

test("a damaged recent list is treated as empty", () => {
  storage.set("recent-cities", "{not json");
  assert.deepStrictEqual(getRecentCities(), []);
  storage.set("recent-cities", JSON.stringify({ no: "array" }));
  assert.deepStrictEqual(getRecentCities(), []);
});
