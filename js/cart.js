// Cart stored in memory + localStorage
let cart = JSON.parse(localStorage.getItem("cart") || "[]");

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function findCartItem(id) {
  return cart.find(item => item.id === id);
}

function addToCart(product) {
  // product is an object from menu array
  const existing = findCartItem(product.id);

  if (existing) {
    existing.qty += 1; // condition + update
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1
    });
  }

  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  const item = findCartItem(id);
  if (!item) return;

  item.qty += delta;

  // condition: if qty becomes 0 -> remove
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }

  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

function getTotals() {
  let totalItems = 0;
  let totalPrice = 0;

  for (let i = 0; i < cart.length; i++) {
    totalItems += cart[i].qty;
    totalPrice += cart[i].qty * cart[i].price;
  }

  return { totalItems, totalPrice };
}

function formatYen(amount) {
  return "¥" + amount.toLocaleString("ja-JP");
}

function renderCart() {
  const list = document.getElementById("cartItems");
  const totalItemsEl = document.getElementById("totalItems");
  const totalPriceEl = document.getElementById("totalPrice");

  // If user is not on menu page, ignore
  if (!list || !totalItemsEl || !totalPriceEl) return;

  list.innerHTML = "";

  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted small";
    empty.textContent = "Cart is empty. Add something 🙂";
    list.appendChild(empty);
  } else {
    for (let i = 0; i < cart.length; i++) {
      const item = cart[i];

      const wrap = document.createElement("div");
      wrap.className = "cart-item";

      wrap.innerHTML = `
        <div class="top">
          <div>
            <div class="name">${item.name}</div>
            <div class="muted small">${formatYen(item.price)} each</div>
          </div>
          <button class="pill danger" data-remove="${item.id}">Remove</button>
        </div>
        <div class="controls">
          <button class="pill" data-dec="${item.id}">-</button>
          <b>${item.qty}</b>
          <button class="pill" data-inc="${item.id}">+</button>
          <span class="muted small">= ${formatYen(item.qty * item.price)}</span>
        </div>
      `;

      list.appendChild(wrap);
    }
  }

  const totals = getTotals();
  totalItemsEl.textContent = String(totals.totalItems);
  totalPriceEl.textContent = formatYen(totals.totalPrice);
}

// Handle cart button clicks (event delegation)
function initCartEvents() {
  const list = document.getElementById("cartItems");
  const clearBtn = document.getElementById("clearCartBtn");

  if (clearBtn) {
    clearBtn.addEventListener("click", () => clearCart());
  }

  if (!list) return;

  list.addEventListener("click", (e) => {
    const target = e.target;

    const incId = target.getAttribute("data-inc");
    const decId = target.getAttribute("data-dec");
    const remId = target.getAttribute("data-remove");

    if (incId) changeQty(Number(incId), +1);
    if (decId) changeQty(Number(decId), -1);
    if (remId) removeFromCart(Number(remId));
  });
}

// Checkout form validation (events + conditions)
function initCheckout() {
  const form = document.getElementById("checkoutForm");
  const msg = document.getElementById("checkoutMsg");
  if (!form || !msg) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("custName").value.trim();
    const phone = document.getElementById("custPhone").value.trim();

    if (cart.length === 0) {
      msg.textContent = "❌ Your cart is empty.";
      msg.className = "small";
      return;
    }

    if (name.length < 2) {
      msg.textContent = "❌ Please enter a valid name.";
      msg.className = "small";
      return;
    }

    if (phone.length < 8) {
      msg.textContent = "❌ Please enter a valid phone number.";
      msg.className = "small";
      return;
    }

    // success
    const totals = getTotals();
    msg.textContent = `✅ Thank you, ${name}! Order placed. Total: ${formatYen(totals.totalPrice)}`;
    msg.className = "small";

    clearCart();
    form.reset();
  });
}

// Theme shared (menu page needs it too)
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

function setYear() {
  const y = new Date().getFullYear();
  const el = document.getElementById("year");
  if (el) el.textContent = String(y);
}

// Init for menu page
setYear();
initTheme();
initCartEvents();
initCheckout();
renderCart();
