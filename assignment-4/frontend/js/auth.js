const accountForm = document.querySelector(".auth form");
accountForm.addEventListener("submit", async event => {
  event.preventDefault();
  const button = accountForm.querySelector("button");
  button.disabled = true;
  const fields = Object.fromEntries(new FormData(accountForm));
  try {
    await api("auth/" + accountForm.id, fields);
    if (accountForm.id === "register") {
      location.replace("/auth/login?registered=1&next=" + encodeURIComponent(fields.next));
    } else {
      location.replace(["/orders", "/checkout", "/admin"].includes(fields.next) ? fields.next : "/");
    }
  } catch (error) {
    showError(error.message);
    button.disabled = false;
  }
});
if (new URLSearchParams(location.search).has("registered")) {
  document.querySelector(".auth h1").after("Account created. Sign in to continue.");
}
