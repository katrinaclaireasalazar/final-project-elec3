# Final Project: Web Utilities Suite

## Project Type
Solo project

## Description
This project is a collection of three web-based utilities: a Calculator, a Stopwatch, and a Weather App. Each tool is built with a modern, responsive interface and is designed for ease of use. The Weather App integrates with a public weather API to provide real-time weather information for any city.

---

## Project Overview
- **Calculator:** Perform basic arithmetic operations with a clean, interactive UI.
- **Stopwatch:** Track elapsed time with start, stop, and reset functionality.
- **Weather App:** Search for any city to view current weather and a 5-day forecast.

---

## Main Features
- Responsive design for desktop and mobile
- Calculator with keyboard and button input
- Stopwatch with real-time updates
- Weather App with city search, current weather, and forecast
- Dark and light mode support

---

## APIs Used
### OpenWeatherMap API
- **Base URL:** `https://api.openweathermap.org/data/2.5/`
- **Endpoints:**
  - `/weather` (current weather)
  - `/forecast` (5-day forecast)
- **Parameters:**
  - `q` (city name)
  - `appid` (API key)
  - `units` (metric)
- **Authentication:** API key required (add your key in `script.js`)

---

## Technologies Used
- HTML5
- CSS3
- JavaScript (ES6+)

---

## Getting Started
### 1. Clone or Download the Repository
```sh
git clone <repository-url>
```
Or download the ZIP and extract it.

### 2. Run the Project Locally
1. Open the `final-project-elec3` folder in VS Code or your preferred editor.
2. Open `index.html` in the `calculator`, `stopwatch`, or `weather-api` folders with your browser.

---

## Screenshots
> _Add screenshots here_
- Calculator: ![Calculator Screenshot](screenshots/calculator.png)
- Stopwatch: ![Stopwatch Screenshot](screenshots/stopwatch.png)
- Weather App: ![Weather App Screenshot](screenshots/weather.png)

---

## Credits & API Attribution
- Weather data provided by [OpenWeatherMap](https://openweathermap.org/)
- UI inspired by modern web app design best practices

---

## Notes
- For the Weather App, you must add your own OpenWeatherMap API key in the `script.js` file.
- This project is for educational purposes as a solo student submission.
