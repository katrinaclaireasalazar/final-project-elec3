const paletteEl = document.getElementById("palette");
const generateBtn = document.getElementById("generateBtn");
const countInput = document.getElementById("countInput");
const statusText = document.getElementById("statusText");
const toast = document.getElementById("toast");

// THEME TOGGLE
const themeToggle = document.getElementById("themeToggle");

// ✅ Correct API Endpoint
const API_URL = "https://x-colors-api.vercel.app/api/random";

// ✅ CORS Proxy (works even on localhost)
const PROXY = "https://corsproxy.io/?";

/* -------------------------------
   🌙 DARK/LIGHT MODE SETUP
--------------------------------- */

// Load theme
if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light");
  themeToggle.textContent = "☀️";
}

// Toggle theme
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");

  if (document.body.classList.contains("light")) {
    localStorage.setItem("theme", "light");
    themeToggle.textContent = "☀️";
  } else {
    localStorage.setItem("theme", "dark");
    themeToggle.textContent = "🌙";
  }
});

/* -------------------------------
   🎨 FETCH COLORS
--------------------------------- */

async function fetchColors(count = 5) {
  paletteEl.innerHTML = "";
  statusText.textContent = "Loading colors... ⏳";

  try {
    const url = PROXY + encodeURIComponent(`${API_URL}?number=${count}`);
    const res = await fetch(url);

    if (!res.ok) throw new Error("API response error");

    const data = await res.json();

    statusText.textContent = `Generated ${count} colors ✅`;
    displayPalette(data);
  } catch (error) {
    statusText.textContent = "❌ Failed to fetch colors. Check console.";
    console.error("FETCH ERROR:", error);
  }
}

/* -------------------------------
   🧩 DISPLAY COLORS
--------------------------------- */

function displayPalette(colors) {
  paletteEl.innerHTML = "";

  colors.forEach(color => {
    const card = document.createElement("div");
    card.className = "color-card";

    card.innerHTML = `
      <div class="color-preview" style="background:${color.hex};"></div>
      <div class="color-info">
        <p><b>${color.hex}</b></p>
        <p>${color.rgb}</p>
        <p>${color.hsl}</p>
        <small>Click to Copy</small>
      </div>
    `;

    card.addEventListener("click", () => copyToClipboard(color.hex));
    paletteEl.appendChild(card);
  });
}

/* -------------------------------
   📋 COPY + TOAST
--------------------------------- */

function copyToClipboard(value) {
  navigator.clipboard.writeText(value);
  showToast(`Copied: ${value}`);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 1500);
}

/* -------------------------------
   ✅ EVENTS
--------------------------------- */

generateBtn.addEventListener("click", () => {
  let count = parseInt(countInput.value);

  if (count < 1) count = 1;
  if (count > 20) count = 20;

  fetchColors(count);
});

// Auto load
fetchColors(parseInt(countInput.value));
