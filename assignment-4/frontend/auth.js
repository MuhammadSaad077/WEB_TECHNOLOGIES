const form = document.querySelector("form");
const params = new URLSearchParams(location.search);
const fromCheckout = params.get("next") === "checkout";
const destination = fromCheckout ? "checkout.html" : "index.html";
const suffix = fromCheckout ? "?next=checkout" : "";
const message = document.querySelector("#message");
const submit = form.querySelector("button");

document.querySelector("#switch").href += suffix;
if (params.has("registered")) message.textContent = "Account created. Sign in to continue.";
else if (fromCheckout) message.textContent = "Sign in to finish checkout. Your cart is saved.";

form.addEventListener("submit", async event => {
  event.preventDefault();
  submit.disabled = true;
  try {
    await api("auth/" + form.id, {
      email: document.querySelector("#email").value.trim(),
      password: document.querySelector("#password").value
    });
    if (form.id === "register") {
      location.replace("login.html?registered=1" + (fromCheckout ? "&next=checkout" : ""));
    } else {
      location.replace(destination);
    }
  } catch (error) {
    showError(error.message);
    submit.disabled = false;
  }
});

start(() => {
  if (userEmail) location.replace(destination);
});
