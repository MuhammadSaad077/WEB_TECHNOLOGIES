// Shared by all pages. The cart stores IDs and quantities, never customer data.
const storageKey = "brickshop.cart.v2";
let products = [];
let cart = [];
let noticeTimer;
let userEmail = null;

function money(cents) {
  return "€" + (cents / 100).toFixed(2);
}

function unitCents(product) {
  return Math.round(product.price * 100);
}

// Escape database text before interpolating it into card and cart HTML.
function escapeHTML(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function findProduct(id) {
  return products.find(product => product.id === id);
}

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(saved)) return [];
    return saved.filter(item => item && findProduct(item.id) &&
      Number.isSafeInteger(item.quantity) && item.quantity > 0 && item.quantity <= 999);
  } catch {
    return [];
  }
}

function updateCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector("#count").textContent = count;
}

function saveCart() {
  updateCount();
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch {
    showError("Allow browser storage to keep your cart when changing pages.");
  }
}

function addProduct(id, quantity = 1) {
  const existing = cart.find(item => item.id === id);
  if ((existing?.quantity || 0) + quantity > 999) {
    showError("The maximum quantity for a set is 999.");
    return;
  }
  if (existing) existing.quantity += quantity;
  else cart.push({ id, quantity });
  saveCart();

  const notice = document.querySelector("#notice");
  notice.textContent = findProduct(id).name + " added to cart";
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ""; }, 2200);
}

function cartTotal() {
  return cart.reduce((sum, item) => {
    return sum + unitCents(findProduct(item.id)) * item.quantity;
  }, 0);
}

function showError(message) {
  const error = document.querySelector("#error");
  error.textContent = message;
  error.hidden = false;
}

// All requests use the same origin. The browser manages the session cookie.
async function api(path, body) {
  const options = body === undefined ? {} : {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  };
  const response = await fetch("/api/" + path, options);
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.detail || "Request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

async function start(renderPage) {
  try {
    const [catalog, session] = await Promise.all([api("products"), api("auth/me")]);
    products = catalog;
    userEmail = session.email;
    if (userEmail) {
      const account = document.querySelector("#account");
      account.textContent = "Sign out";
      account.title = userEmail;
      account.addEventListener("click", async event => {
        event.preventDefault();
        try {
          await api("auth/logout", {});
          location.replace("index.html");
        } catch (error) {
          showError(error.message);
        }
      });
    }
    cart = readCart();
    updateCount();
    await renderPage();
  } catch (error) {
    document.querySelector("#matches")?.remove();
    showError(error.message);
  }
}

window.addEventListener("pageshow", event => {
  if (event.persisted) location.reload();
});
