// Run with Node. A tiny DOM stand-in tests the actual event handlers without a browser.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");

function element() {
  return {
    value: "", children: [], attributes: {}, listeners: {},
    addEventListener(event, handler) { this.listeners[event] = handler; },
    append(child) { this.children.push(child); },
    replaceChildren() { this.children = []; },
    setAttribute(key, value) { this.attributes[key] = value; },
    removeAttribute(key) { delete this.attributes[key]; },
    type(text) { this.value = text; this.listeners.input(); }
  };
}

function load(name) {
  const read = ext => fs.readFileSync(path.join(__dirname, "..", name + ext), "utf8");
  const html = read(".html");
  assert.ok(html.includes('src="' + name + '.js" defer'));
  const nodes = {};
  for (const match of html.matchAll(/ id="([^"]+)"/g)) {
    nodes[match[1]] = element();
  }
  const document = {
    querySelector: selector => nodes[selector.slice(1)],
    createElement: element
  };
  vm.runInNewContext(read(".js"), { document });
  return nodes;
}

console.log("LAB 03    /    BrickShop    /    Node " + process.version);
console.log("\n01   QUANTITY");
const { minus, plus, quantity, total } = load("quantity");
for (const [button, amount, cost] of [
  [minus, 1, "€629.99"], [plus, 2, "€1259.98"],
  [plus, 3, "€1889.97"], [minus, 2, "€1259.98"], [minus, 1, "€629.99"]
]) {
  button.listeners.click();
  assert.equal(quantity.textContent, amount);
  assert.equal(total.textContent, cost);
  assert.equal(minus.disabled, amount === 1);
  console.log("PASS  " + (button === minus ? "-" : "+") + "   quantity " + amount +
    "   subtotal " + total.textContent + (minus.disabled ? "   minus disabled" : ""));
}

console.log("\n02   LIVE SEARCH");
const { search, results, summary } = load("search");
assert.equal(results.children.length, 10);
for (const [query, count] of [[" CasTLe ", 2], ["orch", 1], ["xyz", 0], ["", 10]]) {
  search.type(query);
  assert.equal(results.children.length, count);
  if (count === 2) {
    assert.deepEqual(results.children.map(item => item.textContent),
      ["Hogwarts Castle", "Medieval Castle"]);
  }
  if (!count) assert.match(summary.textContent, /No sets/);
  console.log("PASS  " + JSON.stringify(query).padEnd(13) + summary.textContent);
}

console.log("\n03   EMAIL FORMAT");
const { email, feedback } = load("email");
for (const [value, status] of [
  ["saad@", "invalid"], ["a..b@example.com", "invalid"],
  ["a@@example.org", "invalid"], ["saad@example.com", "valid"],
  ["user+lab@uni.edu.pk", "valid"], ["", ""]
]) {
  email.type(value);
  assert.equal(feedback.className, status);
  assert.equal(email.attributes["aria-invalid"], status ? String(status === "invalid") : undefined);
  console.log("PASS  " + JSON.stringify(value).padEnd(25) + (status || "neutral"));
}
console.log("\nAll three event-handler checks passed.");
