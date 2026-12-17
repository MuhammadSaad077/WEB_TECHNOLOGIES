// EJS supplies the initial cards. Search the whole catalog without a page reload.
async function searchCatalog() {
  const grid = document.querySelector("#catalog");
  const initial = [...grid.children];
  const search = document.querySelector("#search");
  const products = await api("products");
  function refresh() {
    const term = search.value.trim().toLowerCase();
    const matches = products.filter(p => p.name.toLowerCase().includes(term));
    grid.replaceChildren(...(term ? matches.map(card) : initial));
    document.querySelector("#matches").textContent = term ? matches.length + " matching sets" : "";
  }
  search.addEventListener("input", refresh);
  refresh();
}

function card(product) {
  const article = document.createElement("article");
  article.className = "card";
  article.innerHTML = '<a><img alt=""><span class="tag"></span><h3></h3></a>' +
    '<b></b><form method="post" class="plain add"><button>Add to cart</button></form>';
  article.querySelector("a").href = "/product/" + encodeURIComponent(product.slug);
  article.querySelector("img").src = "/images/" + product.image;
  article.querySelector("span").textContent = product.category;
  article.querySelector("h3").textContent = product.name;
  article.querySelector("b").textContent = "€" + product.price.toFixed(2);
  article.querySelector("form").action = "/cart/add/" + encodeURIComponent(product.id);
  return article;
}

async function productDetail() {
  const qty = document.querySelector("#qty");
  document.querySelector("#less").onclick = () => qty.stepDown();
  document.querySelector("#more").onclick = () => qty.stepUp();
  const id = document.querySelector(".detail").dataset.product;
  const product = await api("products/" + encodeURIComponent(id));
  document.querySelector("#price").textContent = "€" + product.price.toFixed(2);
}

const load = document.querySelector("#catalog") ? searchCatalog : productDetail;
load().catch(error => showError(error.message));
