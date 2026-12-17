const cartPanel = document.querySelector("#cart");

function cartRow(item) {
  const product = findProduct(item.id);
  return `
    <article class="cart-row" data-id="${escapeHTML(item.id)}">
      <img src="images/${escapeHTML(product.image)}" alt="">
      <div>
        <a href="product.html?id=${encodeURIComponent(item.id)}">${escapeHTML(product.name)}</a>
        <p>${money(unitCents(product))} each</p>
      </div>
      <div class="stepper">
        <button data-action="less" aria-label="Decrease ${escapeHTML(product.name)}"
                ${item.quantity === 1 ? "disabled" : ""}>−</button>
        <output>${item.quantity}</output>
        <button data-action="more" ${item.quantity === 999 ? "disabled" : ""} aria-label="Increase ${escapeHTML(product.name)}">+</button>
      </div>
      <b>${money(unitCents(product) * item.quantity)}</b>
      <button class="remove" data-action="remove" aria-label="Remove ${escapeHTML(product.name)}">Remove</button>
    </article>`;
}

function renderCart() {
  if (!cart.length) {
    cartPanel.innerHTML = "<p>Your cart is empty. Pick a set to start building.</p>";
    return;
  }
  cartPanel.innerHTML = cart.map(cartRow).join("") + `
    <div class="row total">
      <strong aria-live="polite">Total &nbsp; ${money(cartTotal())}</strong>
      <a class="button" href="checkout.html">Checkout →</a>
    </div>`;
}

// One listener continues to work after the rows are redrawn.
cartPanel.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.closest("article").dataset.id;
  const action = button.dataset.action;
  if (action === "remove") {
    cart = cart.filter(item => item.id !== id);
  } else {
    const item = cart.find(item => item.id === id);
    const change = action === "more" ? 1 : -1;
    item.quantity = Math.min(999, Math.max(1, item.quantity + change));
  }
  saveCart();
  renderCart();
  const row = cartPanel.querySelector(`[data-id="${CSS.escape(id)}"]`);
  if (row) {
    const next = row.querySelector(`[data-action="${action}"]`);
    (next.disabled ? row.querySelector("button:not(:disabled)") : next).focus();
  }
});

start(renderCart);
