// Node test harness. Run from assignment-3 with node tests/shop.cjs.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const read = file => fs.readFileSync(__dirname + "/../" + file, "utf8");
const products = JSON.parse(read("products.json"));
const data = new Map();
let count = 0;

function check(label, ok) {
  assert.ok(ok, label);
  console.log("PASS  " + label);
  count++;
}

// Supply only the DOM methods used by these exercises. No browser is launched.
function element(id) {
  return {
    id, children: [], listeners: {}, value: "", attributes: {},
    addEventListener(type, callback) { this.listeners[type] = callback; },
    setAttribute(key, value) { this.attributes[key] = value; },
    getAttribute(key) { return this.attributes[key]; },
    append(child) { this.children.push(child); },
    focus() { this.focused = true; }, reset() {},
    querySelector() { return null; }
  };
}

async function visit(page, query = "") {
  const html = read(page + ".html");
  const nodes = {};
  if (page === "index") nodes.explore = element("explore");
  for (const [, id] of html.matchAll(/ id="([^"]+)"/g)) nodes[id] = element(id);
  if (page === "product") {
    for (const id of ["more", "less", "qty", "add"]) nodes[id] = element(id);
  }
  if (page === "checkout") {
    nodes.checkout = element("checkout");
    nodes.order.querySelectorAll = () => ["name","email","phone","address"].map(id => nodes[id]);
  }
  const env = vm.createContext({
    location: { search: query }, URLSearchParams,
    window: { addEventListener() {} },
    document: {
      querySelector: selector => nodes[selector.slice(1)],
      createElement: element
    },
    fetch: async path => ({ ok: true, json: async () => JSON.parse(read(path)) }),
    localStorage: { getItem: key => data.get(key), setItem: (key, val) => data.set(key,val) },
    setTimeout() {}, clearTimeout() {}
  });
  for (const [, file] of html.matchAll(/script defer src="([^"]+)"/g)) {
    await vm.runInContext(read(file), env);
  }
  nodes.run = source => vm.runInContext(source, env);
  return nodes;
}

async function test() {
  console.log("BrickShop   /   Assignment 3   /   Node " + process.version);
  const home = await visit("index");
  check("Fetch and render eight products", home.matches.textContent === "8 sets");
  for (const product of products) {
    const detail = await visit("product", "?id=" + product.id);
    assert.ok(detail.detail.innerHTML.includes(product.name));
  }
  check("Eight product links resolve to the right details", true);
  home.filters.children.find(b => b.textContent === "Cars").listeners.click();
  check("Category filter returns two cars", home.matches.textContent === "2 sets");
  home.search.value = " CHIRON ";
  home.search.listeners.input();
  check("Search and category work together", home.matches.textContent === "1 set");
  home.catalog.listeners.click({ target: { closest: () => ({ dataset: { id: "chiron" } }) } });
  check("Listing click updates the count", home.count.textContent === 1);
  const detail = await visit("product", "?id=paris");
  detail.more.listeners.click();
  detail.add.listeners.click();
  check("Add two from details across pages", detail.count.textContent === 3);
  detail.less.listeners.click();
  detail.add.listeners.click();
  const cart = await visit("cart");
  check("Repeated item merges into one row", cart.run("cart.length === 2 && cart[1].quantity === 3"));
  check("Integer cent total for mixed cart", cart.run("cartTotal()") === 191496);
  function click(id, action) {
    const button = { dataset: { action }, closest: () => ({ dataset: {id} }) };
    cart.cart.listeners.click({ target: { closest: () => button } });
  }
  click("paris", "less");
  check("Minus redraws the total", cart.cart.innerHTML.includes("€1284.97"));
  click("chiron", "less");
  check("Minimum quantity stays at one", cart.run("cart[0].quantity") === 1);
  click("chiron", "more");
  check("Plus updates badge and price", cart.count.textContent === 4 && cart.run("cartTotal()") === 130996);
  click("chiron", "remove");
  check("Remove updates cart and subtotal", cart.count.textContent === 2 && cart.run("cartTotal()") === 125998);
  const payment = await visit("checkout");
  const submit = () => payment.order.listeners.submit({ preventDefault() {} });
  submit();
  check("Blank fields block checkout", payment.name.focused && payment.addressError.textContent);
  payment.name.value = "Demo Student";
  payment.address.value = "Campus Road";
  payment.email.value = "bad@";
  payment.phone.value = "123";
  submit();
  check("Email and phone show errors", payment.emailError.textContent && payment.phoneError.textContent);
  payment.email.value = "student+lab@example.com";
  payment.phone.value = "+92 300 1234567";
  click("paris","less");
  submit();
  check("Changed cart prompts review", payment.success.textContent.includes("changed"));
  payment.phone.value = "0300-1234567";
  submit();
  check("Valid demo order clears cart", payment.count.textContent === 0 && payment.success.textContent.includes("€629.99"));
  check("Empty checkout is blocked", (await visit("checkout")).checkout.hidden);
  data.set("brickshop.cart.v1", "not JSON");
  check("Corrupt storage recovers safely", (await visit("cart")).count.textContent === 0);
  console.log("\n" + count + " checks passed.");
}
test().catch(error => { console.error(error); process.exitCode = 1; });
