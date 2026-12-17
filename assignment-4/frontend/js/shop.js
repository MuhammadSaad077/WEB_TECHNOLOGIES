async function api(path, body) {
  const options = body === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  };
  const response = await fetch("/api/" + path, options);
  if (response.status === 204) return;
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.detail || "Request failed.");
    error.status = response.status;
    throw error;
  }
  return result;
}

function showError(message) {
  const error = document.querySelector("#error");
  error.textContent = message;
  error.hidden = false;
}

let noticeTimer;
document.addEventListener("submit", async event => {
  const form = event.target;
  if (!form.matches(".add")) return;
  event.preventDefault();
  const button = form.querySelector("button:not([type=button])");
  button.disabled = true;
  try {
    const quantity = Number(new FormData(form).get("quantity") || 1);
    const result = await fetch(form.action, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quantity })
    });
    if (!result.ok) throw new Error(await result.text());
    document.querySelector("#count").textContent = (await result.json()).count;
    const notice = document.querySelector("#notice");
    notice.textContent = "Added to your cart";
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.textContent = ""; }, 2200);
  } catch (error) { showError(error.message); }
  finally { button.disabled = false; }
});

window.addEventListener("pageshow", event => {
  if (event.persisted) location.reload();
});
