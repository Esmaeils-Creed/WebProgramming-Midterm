# My City's Weather

## Table of Contents

| Page | Section |
|---|---|
| 3 | 1.1. Introduction |
| 3 | 1.2. APIs |
| 3 | 1.2.1. Finding a City |
| 4 | 1.2.2. Getting the Weather |
| 5 | 1.3. The Website |
| 5 | 1.3.1. Search Form |
| 5 | 1.3.2. City Selection |
| 5 | 1.3.3. Current Weather |
| 5 | 1.3.4. Seven-Day Forecast |
| 6 | 1.3.5. Layout |
| 6 | 1.4. Weather Condition Codes |
| 6 | 1.5. Cache |
| 7 | 1.6. Errors |
| 7 | 1.7. If the Service Is Unavailable |
| 7 | 1.8. Implementation Notes |
| 8 | 1.9. Publishing |
| 8 | 1.10. Frequently Asked Questions |

---

## 1. My City's Weather

### 1.1. Introduction

In this project you build a small website for displaying the weather. The user enters the name of a city, and the website shows the weather of that city and the seven-day forecast. The data is fetched from the free Open-Meteo service, which requires no API key¹ and no registration and accepts direct requests from the browser; therefore the entire project is done with just HTML, CSS, and JavaScript, without any server.

### 1.2. APIs

For this project you need two APIs. Both work with a GET request and return the response in JSON format.

#### 1.2.1. Finding a City

The first API takes the name of a city and returns a list of locations with that name, along with their geographic coordinates:

```
https://geocoding-api.open-meteo.com/v1/search?name={city}&count=5&language=fa
```

The `language=fa` parameter makes the city and country names come back in Persian. The city name itself can be sent in either Persian or English. For readability, this sample uses `language=en`; the response comes with `name=Tabriz`. With `language=fa` the fields come in Persian (part of the response has been removed to make it shorter):

```json
{
  "results": [
    {
      "id": 113646,
      "name": "Tabriz",
      "latitude": 38.08,
      "longitude": 46.2919,
      "country": "Iran",
      "admin1": "East Azerbaijan Province",
      "timezone": "Asia/Tehran"
    },
    {
      "id": 26300,
      "name": "Tabrizak",
      "latitude": 36.44325,
      "longitude": 47.88657,
      "country": "Iran",
      "admin1": "Zanjan",
      "timezone": "Asia/Tehran"
    }
  ],
  "generationtime_ms": 0.16
}
```

> **Note**
>
> When no city with the given name is found, the service does not return an error: the response comes with code 200, but the `results` field does not exist. Your code must detect this case.

#### 1.2.2. Getting the Weather

The second API takes the coordinates of a location and returns its current weather and daily forecast. You name the fields you want in the URL yourself:

```
https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}
  &current=temperature_2m,apparent_temperature,relative_humidity_2m,
           wind_speed_10m,weather_code,is_day
  &daily=weather_code,temperature_2m_max,temperature_2m_min,
         precipitation_probability_max
  &timezone=auto&forecast_days=7
```

For readability the address is written on several lines; in your code, build it on a single line without spaces. The response for Tabriz is as follows (part of the response has been removed):

```json
{
  "timezone": "Asia/Tehran",
  "current_units": {
    "temperature_2m": "°C",
    "relative_humidity_2m": "%",
    "wind_speed_10m": "km/h"
  },
  "current": {
    "time": "2026-11-10T09:15",
    "temperature_2m": 0.3,
    "apparent_temperature": -3.5,
    "relative_humidity_2m": 64,
    "wind_speed_10m": 6.4,
    "weather_code": 0,
    "is_day": 1
  },
  "daily": {
    "time": ["2026-11-10", "2026-11-11", "2026-11-12", "...", "2026-11-16"],
    "weather_code": [2, 3, 3, 1, 3, 3, 80],
    "temperature_2m_max": [6.1, 6.0, 8.1, 10.6, 11.9, 11.7, 12.3],
    "temperature_2m_min": [-3.2, -0.7, -0.9, -0.4, 1.0, 3.7, 4.8],
    "precipitation_probability_max": [0, 3, 0, 0, 0, 3, 20]
  }
}
```

Be careful that the `daily` section is a single object whose fields are arrays, not an array of objects: the information of day *i* is at index *i* of each array. The complete documentation of this service is at:

https://open-meteo.com/en/docs

### 1.3. The Website

Your website is a single page and consists of four parts.

#### 1.3.1. Search Form

The page contains a form with one text box and one button. By pressing the button or the Enter key, the city name is sent to the first API. If the box is empty, no request is sent and an appropriate message is shown. The page **must not** reload.

#### 1.3.2. City Selection

If the search has more than one result, show the list of results so the user can select one. Each result must have the city name, the province (`admin1`) if available, and the country, because many cities have identical names. If there is only one result, go directly to its weather. If there are no results, show the message "No city was found with this name" on the page itself.

#### 1.3.3. Current Weather

A big card with this information:

- City name and country
- Current temperature and apparent temperature², with the correct unit
- Humidity and wind speed, with the correct unit
- A Persian description of the weather condition and an icon for it (from the table)

The background color or image of this card must change according to the value of `is_day` (1 and 0): one state for day and one for night. Do this by adding or removing one class on the card; do not set colors in JavaScript. Only CSS should handle this.

#### 1.3.4. Seven-Day Forecast

Under the main card, seven small cards, one for each day. Each card shows the day name in Persian, the weather icon, the maximum and minimum temperature, and the precipitation probability. For the first card, instead of the day name, write the word "Today" (امروز).

> **Hint**
>
> You do not need to compute the weekday name yourself:
>
> ```js
> new Date("2026-11-12").toLocaleDateString("fa-IR", { weekday: "long" });  // "Thursday", written in Persian
> ```

#### 1.3.5. Layout

On wide pages, the seven forecast cards sit side by side in one row. On pages narrower than 600px (e.g., a phone), the cards must stack vertically and there must be no horizontal scroll on the page. For this, use flexbox or grid together with a media query. The page is right-to-left (`dir="rtl"`) and all texts are in Persian.

### 1.4. Weather Condition Codes

The `weather_code` field is a number defined by the World Meteorological Organization³. The table below groups the codes. For a code that is not in the table, show "Unknown" (نامشخص). You may use an emoji, an image, or an SVG as the icon.

| Code | Description |
|---|---|
| 0 | Clear |
| 1, 2 | Partly cloudy |
| 3 | Cloudy |
| 45, 48 | Fog |
| 51, 53, 55, 56, 57 | Drizzle |
| 61, 63, 65, 66, 67 | Rain |
| 71, 73, 75, 77 | Snow |
| 80, 81, 82 | Rain showers |
| 85, 86 | Snow showers |
| 95, 96, 99 | Thunderstorm |

Table 1: Weather condition codes.

Write this mapping once and in one place (e.g., a function or an object) and use the same one for the main card and the forecast cards.

### 1.5. Cache

The weather changes every few minutes, so there is no need to send a request again for every search. Store the response of the second API, together with the time it was received, in `localStorage`. Build the cache key from the city's coordinates, not from the text the user typed, because «تبریز» and "Tabriz" are one city. If the same city is requested again and the stored data is less than **30 minutes** old, show it without a new request; if it is older, write on the page that the data came from the cache a few minutes ago and send a new request, replacing the stored data.

### 1.6. Errors

- No messages with `alert`; dedicate a part of the page to messages.
- "No city found" (the `results` field being absent) and the empty search box are mandatory.
- While waiting for the response, the search button must be disabled so the user does not send the request twice.

> **Bonus**
>
> If the request fails due to a network problem (`fetch` throws an error) or `response.ok` is false, show an appropriate message; if there is older data for this same city in the cache, show it with the label "stale data."

> **Bonus**
>
> A button to switch the unit between Celsius and Fahrenheit; the conversion must be your own. After changing the unit, no new request should be sent. The user's choice must remain after the page reloads.

> **Bonus**
>
> Show the last five cities the user has viewed as buttons under the search form. Clicking each one shows that city's weather without searching again (i.e., without the first API).

### 1.7. If the Service Is Unavailable

Open-Meteo has a request-rate limit (about ten thousand requests per day per IP), which for this project is far more than needed; however, the internet or the service itself may be unavailable for a few hours. In that case:

1. Put two files, `data/forecast.json` and `data/search.json`, in the project, containing sample responses like these, and temporarily change the request addresses to these files so that work on the page's appearance does not stop.
2. Before submission, return the addresses to the main service. The submitted version must work with the real service.
3. If the service was unavailable for more than half of the project deadline, send an email with a subject line starting with [IE] so the deadline can be reviewed.

### 1.8. Implementation Notes

- The project has exactly three main files: `index.html`, `style.css`, `script.js`. No inline style and script in the HTML.
- Using libraries and frameworks (including Bootstrap, jQuery, Tailwind) is **not allowed**. Using a font from Google Fonts or similar is allowed.
- Use `fetch` and `async/await` for the requests.
- Comments explaining the function of JavaScript code blocks and CSS blocks are mandatory. Each function must have at least one line of comment.
- Comments must be in english. Avoid writing too much comments (which is common with AI tools). Write ONLY as much as necessary.
- Since this project has direct and unchangable specifications, avoid changing the problem statement or doing things outside what has been stated.
