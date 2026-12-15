// Shared by all pages. The cart stores IDs and quantities, never customer data.
const storageKey = "brickshop.cart.v1";
let products = [];
let cart = [];
let noticeTimer;

function money(cents) {
  return "€" + (cents / 100).toFixed(2);
}

function unitCents(product) {
  return Math.round(product.price * 100);
}

function findProduct(id) {
  return products.find(product => product.id === id);
}

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(saved)) return [];
    return saved.filter(item => item && findProduct(item.id) &&
      Number.isSafeInteger(item.quantity) && item.quantity > 0);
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

async function start(renderPage) {
  try {
    const response = await fetch("products.json");
    if (!response.ok) throw new Error("Catalog HTTP " + response.status);
    products = await response.json();
  } catch (error) {
    console.error(error);
    document.querySelector("#matches")?.remove();
    showError("Could not load products. Open the folder with Live Server and refresh.");
    return;
  }
  cart = readCart();
  updateCount();
  renderPage();
  // Back navigation can restore an old page from the browser cache.
  window.addEventListener("pageshow", event => {
    if (event.persisted) location.reload();
  });
}
