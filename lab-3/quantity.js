const minus = document.querySelector("#minus");
const plus = document.querySelector("#plus");
const quantity = document.querySelector("#quantity");
const total = document.querySelector("#total");

const priceInCents = 62999;
let count = 1;

function updateQuantity(change) {
  // Clamp the value even if this function is called directly.
  count = Math.max(1, count + change);
  quantity.textContent = count;
  minus.disabled = count === 1;
  total.textContent = "€" + (count * priceInCents / 100).toFixed(2);
}

minus.addEventListener("click", () => updateQuantity(-1));
plus.addEventListener("click", () => updateQuantity(1));
