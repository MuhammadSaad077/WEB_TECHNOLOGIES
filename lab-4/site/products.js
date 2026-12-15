const list = document.querySelector("#products");
const statusLine = document.querySelector("#status");
const reload = document.querySelector("#reload");

async function loadProducts() {
  reload.disabled = true;
  statusLine.textContent = "Loading products…";
  list.replaceChildren();

  try {
    const response = await fetch("http://127.0.0.1:8000/api/products");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const products = await response.json();

    for (const product of products) {
      const row = document.createElement("li");
      const name = document.createElement("span");
      const price = document.createElement("strong");
      name.textContent = product.name;
      price.textContent = "€" + product.price.toFixed(2);
      row.append(name, price);
      list.append(row);
    }
    statusLine.textContent = products.length + " sets · HTTP " + response.status;
  } catch (error) {
    list.replaceChildren();
    statusLine.textContent = "Could not load sets. Check both servers and retry.";
    console.error(error);
  } finally {
    reload.disabled = false;
  }
}

reload.addEventListener("click", loadProducts);
loadProducts();
