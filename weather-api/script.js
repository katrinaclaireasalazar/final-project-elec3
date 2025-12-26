const API_KEY = "acb061ffb60870ca1ba0e3ea9e5e7ee2";

const form = document.getElementById("search-form");
const cityInput = document.getElementById("city");
const statusEl = document.getElementById("status");
const forecastGrid = document.getElementById("forecast-grid");
const themeToggle = document.getElementById("theme-toggle");
const card = {
	location: document.getElementById("location"),
	timestamp: document.getElementById("timestamp"),
	icon: document.getElementById("icon"),
	temp: document.getElementById("temp"),
	summary: document.getElementById("summary"),
	feels: document.getElementById("feels"),
	humidity: document.getElementById("humidity"),
	wind: document.getElementById("wind"),
};

const LAST_CITY_KEY = "weather:last-city";
const THEME_KEY = "weather:theme";

const iconMap = {
	Thunderstorm: "⛈️",
	Drizzle: "🌦️",
	Rain: "🌧️",
	Snow: "❄️",
	Clear: "☀️",
	Clouds: "☁️",
};

const toTitle = (str) => str.replace(/(^|\s)\w/g, (m) => m.toUpperCase());

const formatTime = (unixSeconds, timezoneOffsetSeconds) => {
	const local = new Date((unixSeconds + timezoneOffsetSeconds) * 1000);
	return local.toLocaleString(undefined, {
		hour: "2-digit",
		minute: "2-digit",
		weekday: "short",
	});
};

const setStatus = (message, isError = false) => {
	statusEl.textContent = message;
	statusEl.style.color = isError ? "var(--danger)" : "var(--muted)";
};

const saveLastCity = (city) => {
	try {
		localStorage.setItem(LAST_CITY_KEY, city);
	} catch (err) {
		console.warn("Unable to persist last city", err);
	}
};

const getLastCity = () => {
	try {
		return localStorage.getItem(LAST_CITY_KEY);
	} catch (err) {
		return null;
	}
};

const renderWeather = (data) => {
	const { name, sys, weather, main, wind, dt, timezone } = data;
	const conditions = weather?.[0] ?? {};
	const icon = iconMap[conditions.main] || "🌤️";
	const temp = Math.round(main.temp);
	const feels = Math.round(main.feels_like);
	const windKmh = (wind.speed * 3.6).toFixed(1);

	card.location.textContent = `${name}, ${sys.country}`;
	card.timestamp.textContent = formatTime(dt, timezone);
	card.icon.textContent = icon;
	card.temp.textContent = `${temp}°C`;
	card.summary.textContent = toTitle(conditions.description || "No description");
	card.feels.textContent = `${feels}°C`;
	card.humidity.textContent = `${main.humidity}%`;
	card.wind.textContent = `${windKmh} km/h`;
};

const buildDailyForecast = (list, timezoneOffset) => {
	const byDay = new Map();

	list.forEach((item) => {
		const shifted = new Date((item.dt + timezoneOffset) * 1000);
		const dateKey = shifted.toDateString();
		const hour = shifted.getUTCHours();
		const entry = byDay.get(dateKey) || { midday: null, fallback: null };

		if (!entry.fallback) entry.fallback = item;
		if (hour === 12) entry.midday = item;

		byDay.set(dateKey, entry);
	});

	const days = Array.from(byDay.entries())
		.slice(0, 5)
		.map(([_, entry]) => entry.midday || entry.fallback)
		.filter(Boolean);

	return days.map((item) => {
		const shifted = new Date((item.dt + timezoneOffset) * 1000);
		const day = shifted.toLocaleDateString(undefined, { weekday: "short" });
		const icon = iconMap[item.weather?.[0]?.main] || "🌤️";
		return {
			day,
			icon,
			desc: toTitle(item.weather?.[0]?.description || ""),
			max: Math.round(item.main.temp_max),
			min: Math.round(item.main.temp_min),
		};
	});
};

const renderForecast = (list, timezoneOffset) => {
	const daily = buildDailyForecast(list, timezoneOffset);

	if (!daily.length) {
		forecastGrid.innerHTML = '<p class="muted">No forecast available.</p>';
		return;
	}

	forecastGrid.innerHTML = daily
		.map(
			(day) =>
				`<div class="forecast-card">
					<span class="day">${day.day}</span>
					<span class="icon" aria-hidden="true">${day.icon}</span>
					<div class="temps"><span>${day.max}°</span><span>${day.min}°</span></div>
					<span class="muted" style="font-size:13px;">${day.desc}</span>
				</div>`
		)
		.join("");
};

const fetchWeather = async (city) => {
	if (!API_KEY || API_KEY.includes("YOUR_OPENWEATHER_API_KEY")) {
		setStatus("Add your OpenWeather API key in script.js to fetch data.", true);
		return;
	}

	const query = city.trim();
	if (!query) {
		setStatus("Type a city to get the forecast.", true);
		return;
	}

	setStatus("Loading forecast…");
	form.querySelector("button[type='submit']").disabled = true;

	try {
		const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(query)}&appid=${API_KEY}&units=metric`;
		const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(query)}&appid=${API_KEY}&units=metric`;

		const [currentRes, forecastRes] = await Promise.all([fetch(currentUrl), fetch(forecastUrl)]);

		if (!currentRes.ok) {
			const msg = currentRes.status === 404 ? "City not found. Try another." : "Unable to reach the weather service.";
			throw new Error(msg);
		}

		if (!forecastRes.ok) {
			throw new Error("Forecast unavailable right now.");
		}

		const currentData = await currentRes.json();
		const forecastData = await forecastRes.json();

		renderWeather(currentData);
		renderForecast(forecastData.list || [], forecastData.city?.timezone || 0);

		setStatus("Updated just now");
		saveLastCity(query);
	} catch (err) {
		console.error(err);
		setStatus(err.message || "Something went wrong.", true);
		forecastGrid.innerHTML = '<p class="muted">Could not load forecast.</p>';
	} finally {
		form.querySelector("button[type='submit']").disabled = false;
	}
};

const applyTheme = (theme) => {
	const chosen = theme === "light" ? "light" : "dark";
	document.documentElement.setAttribute("data-theme", chosen);
	const isDark = chosen === "dark";
	themeToggle.textContent = isDark ? "Dark mode" : "Light mode";
	themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
	localStorage.setItem(THEME_KEY, chosen);
};

form.addEventListener("submit", (event) => {
	event.preventDefault();
	fetchWeather(cityInput.value);
});

document.querySelectorAll(".quick-picks button").forEach((btn) => {
	btn.addEventListener("click", () => {
		const city = btn.dataset.city;
		cityInput.value = city;
		fetchWeather(city);
	});
});

window.addEventListener("DOMContentLoaded", () => {
	const savedTheme = localStorage.getItem(THEME_KEY) || "dark";
	applyTheme(savedTheme);

	const lastCity = getLastCity();
	if (lastCity) {
		cityInput.value = lastCity;
		fetchWeather(lastCity);
	} else {
		cityInput.focus();
	}
});

themeToggle.addEventListener("click", () => {
	const current = document.documentElement.getAttribute("data-theme") || "dark";
	applyTheme(current === "dark" ? "light" : "dark");
});
