function productCard(product) {
  const link = "product.html?id=" + encodeURIComponent(product.id);
  return `
    <article class="card">
      <a href="${link}">
        <img src="images/${escapeHTML(product.image)}" alt="">
        <span class="tag">${escapeHTML(product.category)}</span>
        <h3>${escapeHTML(product.name)}</h3>
      </a>
      <b>${money(unitCents(product))}</b>
      <button data-id="${escapeHTML(product.id)}" aria-label="Add ${escapeHTML(product.name)} to cart">Add to Cart</button>
    </article>`;
}

function showCatalog() {
  const grid = document.querySelector("#catalog");
  const search = document.querySelector("#search");
  const filters = document.querySelector("#filters");
  const categories = ["All sets", ...new Set(products.map(product => product.category))];
  let selected = "All sets";

  function refresh() {
    const term = search.value.trim().toLowerCase();
    const matches = products.filter(product =>
      (selected === "All sets" || selected === product.category) &&
      product.name.toLowerCase().includes(term)
    );
    grid.innerHTML = matches.map(productCard).join("");
    document.querySelector("#matches").textContent = matches.length
      ? matches.length + (matches.length === 1 ? " set" : " sets")
      : "No matches. Try a different name or category.";
    for (const button of filters.children) {
      button.setAttribute("aria-pressed", String(button.textContent === selected));
    }
  }

  for (const category of categories) {
    const button = document.createElement("button");
    button.textContent = category;
    button.addEventListener("click", () => {
      selected = category;
      refresh();
    });
    filters.append(button);
  }
  search.addEventListener("input", refresh);
  grid.addEventListener("click", event => {
    const button = event.target.closest("button[data-id]");
    if (button) addProduct(button.dataset.id);
  });
  document.querySelector(".explore").addEventListener("click", () => {
    selected = "All sets";
    search.value = "";
    refresh();
  });
  refresh();
}

async function showDetail() {
  const id = new URLSearchParams(location.search).get("id") || "paris";
  const product = await api("products/" + encodeURIComponent(id));
  document.title = product.name + " | BrickShop";
  const detail = document.querySelector("#detail");
  detail.innerHTML = `
    <img src="images/${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">
    <div>
      <span class="tag">${escapeHTML(product.category)}</span>
      <h1>${escapeHTML(product.name)}</h1>
      <b>${money(unitCents(product))}</b>
      <p>${escapeHTML(product.description)}</p>
      <div class="stepper">
        <button id="less" aria-label="Decrease quantity" disabled>−</button>
        <output id="qty">1</output>
        <button id="more" aria-label="Increase quantity">+</button>
      </div>
      <button id="add">Add to Cart</button>
    </div>`;

  let quantity = 1;
  const less = document.querySelector("#less");
  function step(change) {
    quantity = Math.min(999, Math.max(1, quantity + change));
    document.querySelector("#more").disabled = quantity === 999;
    less.disabled = quantity === 1;
    document.querySelector("#qty").textContent = quantity;
  }
  less.addEventListener("click", () => step(-1));
  document.querySelector("#more").addEventListener("click", () => step(1));
  document.querySelector("#add").addEventListener("click", () => addProduct(id, quantity));
}

start(document.querySelector("#catalog") ? showCatalog : showDetail);
