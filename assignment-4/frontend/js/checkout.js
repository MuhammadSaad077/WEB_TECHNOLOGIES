const form = document.querySelector("#order");
const checkout = document.querySelector(".checkout");
const success = document.querySelector("#success");

function fieldError(id, value) {
  if (!value) return "Please fill in this field.";
  if (id === "email" && !/^[^\s@.]+(?:\.[^\s@.]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(value)) {
    return "Enter an email like name@example.com.";
  }
  // Local and international Pakistani mobile formats.
  if (id === "phone" && !/^(?:0|\+92[ -]?)3\d{2}[ -]?\d{7}$/.test(value)) {
    return "Use 0300-1234567 or +92 300 1234567.";
  }
  return "";
}

function validate(field) {
  const message = fieldError(field.id, field.value.trim());
  document.querySelector("#" + field.id + "Error").textContent = message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

function showCheckout() {
  if (cart.length && !userEmail) {
    location.replace("login.html?next=checkout");
    return;
  }
  document.querySelector("#email").value = userEmail || "";
  checkout.hidden = !cart.length;
  if (!cart.length) {
    success.textContent = "Your cart is empty. Choose a set before checkout.";
    return;
  }
  const lines = cart.map(item => {
    const product = findProduct(item.id);
    return `<p class="row"><span>${escapeHTML(product.name)} × ${item.quantity}</span>
            <b>${money(unitCents(product) * item.quantity)}</b></p>`;
  });
  document.querySelector("#summary").innerHTML = `
    <h2>Order summary</h2>
    ${lines.join("")}
    <p class="row total"><b>Total</b><b>${money(cartTotal())}</b></p>`;
}

const fields = Array.from(form.querySelectorAll("[required]"));
for (const field of fields) {
  field.addEventListener("blur", () => validate(field));
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") validate(field);
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const invalid = fields.filter(field => !validate(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }
  if (!cart.length) return;
  const current = readCart();
  if (JSON.stringify(current) !== JSON.stringify(cart)) {
    cart = current;
    updateCount();
    showCheckout();
    if (cart.length) success.textContent = "Your cart changed. Check the new total before continuing.";
    return;
  }
  const submit = form.querySelector("button");
  submit.disabled = true;
  const delivery = Object.fromEntries(fields.map(field => [field.id, field.value.trim()]));
  try {
    const result = await api("orders", { items: cart, delivery });
    checkout.hidden = true;
    success.textContent = "Order saved. Reference " + result.order_id +
      " · Total " + money(result.total_cents);
    form.reset();
    cart = [];
    saveCart();
    document.querySelector("#error").hidden = true;
  } catch (error) {
    if (error.status === 401) location.replace("login.html?next=checkout");
    else showError(error.message);
  } finally {
    submit.disabled = false;
  }
});

start(showCheckout);
