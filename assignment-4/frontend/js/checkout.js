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
  const cart = Array.from(document.querySelectorAll("#summary [data-id]"), row => ({
    id: row.dataset.id, quantity: Number(row.dataset.quantity)
  }));
  if (!cart.length) return;
  const submit = form.querySelector("button");
  submit.disabled = true;
  const delivery = Object.fromEntries(fields.map(field => [field.id, field.value.trim()]));
  try {
    const result = await api("orders", { items: cart, delivery });
    checkout.hidden = true;
    success.textContent = "Order saved. Reference " + result.order_id +
      " · Total " + "€" + (result.total_cents / 100).toFixed(2);
    form.reset();
    document.querySelector("#count").textContent = "0";
    document.querySelector("#error").hidden = true;
  } catch (error) {
    if (error.status === 401) location.replace("/auth/login?next=/checkout");
    else showError(error.message);
  } finally {
    submit.disabled = false;
  }
});
