let menuData = []; // loaded from JSON

const menuContainer = document.getElementById("menuContainer");
const statusText = document.getElementById("statusText");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const availableOnly = document.getElementById("availableOnly");
const resetBtn = document.getElementById("resetBtn");

function setStatus(text) {
  if (statusText) statusText.textContent = text;
}

async function loadMenu() {
  try {
    setStatus("Loading menu from JSON...");
    const res = await fetch("data/menu.json"); // AJAX fetch
    if (!res.ok) throw new Error("Failed to load JSON");
    menuData = await res.json(); // array of objects
    setStatus(`Loaded ${menuData.length} items.`);
    renderMenu(applyFilters());
  } catch (err) {
    setStatus("❌ Error loading menu.json. Make sure you run with Live Server.");
    console.error(err);
  }
}

function applyFilters() {
  const keyword = (searchInput?.value || "").trim().toLowerCase();
  const category = categoryFilter?.value || "All";
  const onlyAvail = !!availableOnly?.checked;

  let filtered = [];

  // loop + conditions
  for (let i = 0; i < menuData.length; i++) {
    const item = menuData[i];

    // conditions:
    const matchesKeyword =
      keyword === "" ||
      item.name.toLowerCase().includes(keyword) ||
      item.category.toLowerCase().includes(keyword);

    const matchesCategory = category === "All" || item.category === category;

    const matchesAvail = !onlyAvail || item.available === true;

    if (matchesKeyword && matchesCategory && matchesAvail) {
      filtered.push(item);
    }
  }

  // sorting conditions
  const sort = sortFilter?.value || "default";
  if (sort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sort === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  return filtered;
}

function renderMenu(items) {
  if (!menuContainer) return;

  menuContainer.innerHTML = "";

  if (items.length === 0) {
    menuContainer.innerHTML = `<div class="card"><b>No items found.</b><p class="muted">Try changing filters.</p></div>`;
    return;
  }

  for (let i = 0; i < items.length; i++) {
    const p = items[i];

    const card = document.createElement("div");
    card.className = "card product" + (p.available ? "" : " unavailable");

    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}" />
      <h4>${p.name}</h4>

      <div class="badges">
        <span class="badge">${p.category}</span>
        <span class="badge">⭐ ${p.rating}</span>
        <span class="badge">${p.available ? "Available" : "Sold out"}</span>
      </div>

      <div class="price-row">
        <b>¥${p.price}</b>
        <button class="btn btn-primary" ${p.available ? "" : "disabled"} data-add="${p.id}">
          Add
        </button>
      </div>
    `;

    menuContainer.appendChild(card);
  }
}

function initMenuEvents() {
  // input events
  if (searchInput) {
    searchInput.addEventListener("keyup", () => renderMenu(applyFilters()));
  }
  if (categoryFilter) {
    categoryFilter.addEventListener("change", () => renderMenu(applyFilters()));
  }
  if (sortFilter) {
    sortFilter.addEventListener("change", () => renderMenu(applyFilters()));
  }
  if (availableOnly) {
    availableOnly.addEventListener("change", () => renderMenu(applyFilters()));
  }

  // Reset button
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      searchInput.value = "";
      categoryFilter.value = "All";
      sortFilter.value = "default";
      availableOnly.checked = false;
      renderMenu(applyFilters());
    });
  }

  // Add-to-cart buttons (event delegation)
  if (menuContainer) {
    menuContainer.addEventListener("click", (e) => {
      const target = e.target;
      const addId = target.getAttribute("data-add");
      if (!addId) return;

      const id = Number(addId);
      const product = menuData.find(x => x.id === id);
      if (!product) return;

      addToCart(product); // from cart.js
    });
  }
}

// init
initMenuEvents();
loadMenu();
