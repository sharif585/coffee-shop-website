// ===== Helpers =====
function setYear() {
  const y = new Date().getFullYear();
  const el = document.getElementById("year");
  if (el) el.textContent = String(y);
}

function getDayName() {
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  return days[new Date().getDay()];
}

// ===== Theme (light/dark) =====
function applyTheme(theme) {
  const isLight = theme === "light";
  document.documentElement.classList.toggle("light", isLight);
  localStorage.setItem("theme", theme);

  const btn = document.getElementById("themeBtn");
  if (btn) btn.textContent = isLight ? "☀️" : "🌙";
}

function initTheme() {
  const saved = localStorage.getItem("theme") || "dark";
  applyTheme(saved);

  const btn = document.getElementById("themeBtn");
  if (btn) {
    btn.addEventListener("click", () => {
      const current = localStorage.getItem("theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }
}

// ===== Specials (array + loop) =====
function renderSpecials() {
  const specials = [
    "Buy 1 Get 1 (Tea) after 5 PM",
    "Student discount 10% (show ID)",
    "Free cookie with Cappuccino today"
  ];

  const list = document.getElementById("specialList");
  if (!list) return;

  list.innerHTML = "";
  for (let i = 0; i < specials.length; i++) {
    const li = document.createElement("li");
    li.textContent = specials[i];
    list.appendChild(li);
  }
}

// ===== Conditions + Event =====
function initHours() {
  const btn = document.getElementById("openHoursBtn");
  const out = document.getElementById("hoursText");
  if (!btn || !out) return;

  btn.addEventListener("click", () => {
    const day = getDayName();

    // condition example
    if (day === "Sunday") {
      out.textContent = "Today (Sunday): 10:00 - 18:00";
    } else {
      out.textContent = `Today (${day}): 08:00 - 20:00`;
    }
  });
}

// ===== Init =====
setYear();
initTheme();
renderSpecials();
initHours();
