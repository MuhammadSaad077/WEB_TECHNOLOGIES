const test = require("node:test");
const assert = require("node:assert/strict");
const api = require("./server");

test("the lab website can read five products as JSON", async t => {
  const server = api.listen(0, "127.0.0.1");
  await require("node:events").once(server, "listening");
  t.after(() => server.close());
  const origin = "http://127.0.0.1:5500";
  const url = "http://127.0.0.1:" + server.address().port + "/api/products";
  const response = await fetch(url, { headers: { Origin: origin } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), origin);
  assert.match(response.headers.get("content-type"), /application\/json/);
  const products = await response.json();
  assert.equal(products.length, 5);
  assert.ok(products.every(p => p.id && p.name && Number.isFinite(p.price)));
});
