process.env.NODE_ENV = "test";
const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { randomUUID } = require("node:crypto");
const { ObjectId, MongoClient } = require("mongodb");
const createApp = require("../server/app");
const { connect, seedMissing } = require("../server/config/database");

const user = { email: "student@example.com", password: "practice-only" };
const order = {
  items: [{ id: "paris", quantity: 2 }, { id: "chiron", quantity: 1 }],
  delivery: {
    name: "Test Student", email: "delivery@example.com",
    phone: "0300-1234567", address: "Demo Street"
  }
};
let db, client, server, base;

before(async () => {
  const name = "brickshop_test_" + randomUUID();
  // Reproduce a pre-Mongoose installation, including a price edited by its owner.
  const prior = new MongoClient(require("../server/config/settings").uri);
  try {
    await prior.db(name).collection("products").insertOne({
      ...require("../server/data/seed")[1], price_cents: 7456
    });
  } finally { await prior.close(); }
  client = await connect(name);
  db = client.db;
  server = createApp(client).listen(0, "127.0.0.1");
  await once(server, "listening");
  base = "http://127.0.0.1:" + server.address().port;
});

beforeEach(async () => {
  for (const name of ["users", "web_sessions", "orders"]) {
    await db.collection(name).deleteMany({});
  }
});

after(async () => {
  server?.close();
  try { await db?.dropDatabase(); } finally { await client?.close(); }
});

function post(path, body, cookie = "") {
  return fetch(base + "/api/" + path, {
    method: "POST", headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify(body)
  });
}

async function signIn() {
  const registration = await post("auth/register", user);
  assert.equal(registration.status, 201);
  assert.deepEqual(await registration.json(), { email: user.email });
  const login = await post("auth/login", user);
  assert.equal(login.status, 200);
  const cookie = login.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  return cookie.split(";")[0];
}

test("serves the store and reads product prices from MongoDB", async () => {
  assert.equal((await fetch(base)).status, 200);
  assert.equal((await fetch(base + "/docs")).status, 200);
  const response = await fetch(base + "/api/products");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("server-timing"), /app;dur=/);
  const catalog = await response.json();
  assert.equal(catalog.length, 8);
  assert.equal(catalog.find(p => p.id === "falcon").price, 74.56);
  assert.equal(catalog.find(p => p.id === "falcon").category, "Display");
  const filter = { _id: "paris" };
  const products = db.collection("products");
  try {
    await products.updateOne(filter, { $set: { price_cents: 4321 } });
    const detail = await fetch(base + "/api/products/paris");
    assert.equal((await detail.json()).price, 43.21);
  } finally {
    await products.updateOne(filter, { $set: { price_cents: 62999 } });
  }
  assert.equal((await fetch(base + "/api/products/missing")).status, 404);
});

test("hashes passwords, rejects duplicates and checks credentials", async () => {
  assert.equal((await post("auth/register", {})).status, 400);
  await signIn();
  const account = await db.collection("users").findOne({});
  assert.equal(account.password, undefined);
  assert.match(account.password_hash, /^\$2[aby]\$/);
  const duplicate = { ...user, email: " STUDENT@example.com " };
  assert.equal((await post("auth/register", duplicate)).status, 409);
  assert.equal((await post("auth/login", { ...user, password: "wrong-pass" })).status, 401);
});

test("saves the authenticated owner and catalog prices", async () => {
  const cookie = await signIn();
  const response = await post("orders", order, cookie);
  assert.equal(response.status, 201);
  const result = await response.json();
  const record = await db.collection("orders").findOne({ _id: new ObjectId(result.order_id) });
  assert.equal(result.total_cents, 128497);
  assert.equal(record.total_cents, 128497);
  assert.equal(record.items[0].unit_cents, 62999);
  const owner = await db.collection("users").findOne({ email: user.email });
  assert.ok(record.user_id.equals(owner._id));
});

test("requires a session and revokes it on logout", async () => {
  assert.equal((await post("orders", order)).status, 401);
  const cookie = await signIn();
  const me = () => fetch(base + "/api/auth/me", { headers: { cookie } }).then(r => r.json());
  assert.equal((await me()).email, user.email);
  assert.equal((await post("auth/logout", {}, cookie)).status, 204);
  assert.equal((await me()).email, null);
  assert.equal((await post("orders", order, cookie)).status, 401);
});

test("checks expiration before database cleanup", async () => {
  const cookie = await signIn();
  await db.collection("web_sessions").updateMany({}, { $set: { expires: new Date(0) } });
  assert.equal((await post("orders", order, cookie)).status, 401);
});

test("rejects invalid carts, extra fields, bad delivery details and missing sets", async () => {
  const cookie = await signIn();
  const item = order.items[0];
  for (const items of [[], [item, item], [{ ...item, price: 1 }], [null],
    ...[true, 0, 1000, "1", 1.5].map(quantity => [{ ...item, quantity }])]) {
    assert.equal((await post("orders", { ...order, items }, cookie)).status, 400);
  }
  const delivery = { ...order.delivery, phone: "123" };
  assert.equal((await post("orders", { ...order, delivery }, cookie)).status, 400);
  assert.equal((await post("orders", { ...order, user_id: "x" }, cookie)).status, 400);
  const items = [{ ...item, id: "missing" }];
  assert.equal((await post("orders", { ...order, items }, cookie)).status, 404);
  assert.equal(await db.collection("orders").countDocuments(), 0);
});

test("guards checkout before validating the cart and handles API errors as JSON", async () => {
  assert.equal((await post("orders", {})).status, 401);
  const unknown = await fetch(base + "/api/missing");
  assert.equal(unknown.status, 404);
  assert.deepEqual(await unknown.json(), { detail: "Unknown API route." });
  const malformed = await fetch(base + "/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: "{"
  });
  assert.equal(malformed.status, 400);
  assert.deepEqual(await malformed.json(), { detail: "Invalid request." });
  assert.match(malformed.headers.get("server-timing"), /app;dur=/);
});

test("a second login replaces the current session", async () => {
  const oldCookie = await signIn();
  const login = await post("auth/login", user, oldCookie);
  assert.equal(login.status, 200);
  const newCookie = login.headers.get("set-cookie").split(";")[0];
  assert.notEqual(newCookie, oldCookie);
  assert.equal((await post("orders", order, oldCookie)).status, 401);
  assert.equal((await post("orders", order, newCookie)).status, 201);
});

test("serves EJS pages, assets, category links and pagination", async () => {
  for (const path of ["/", "/cart", "/shop", "/shop?page=2", "/shop/category/cars",
    "/product/eiffel-tower", "/auth/register", "/auth/login", "/docs"]) {
    const response = await fetch(base + path);
    const html = await response.text();
    assert.equal(response.status, 200, path);
    if (path === "/") assert.match(html, /shop\/category\/cars/);
    if (path === "/shop") assert.match(html, /Page 1 of 2/);
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+\.(?:css|js|webp|jpg))"/g)) {
      assert.equal((await fetch(new URL(url, base))).status, 200, url);
    }
  }
  assert.equal((await fetch(base + "/admin", { redirect: "manual" })).status, 302);
});

async function request(path, method, body, token) {
  return fetch(base + "/api/" + path, {
    method, headers: { "Content-Type": "application/json", "x-auth-token": token || "" },
    body: JSON.stringify(body)
  });
}

test("customer JWT can place and view own orders but cannot administer the store", async () => {
  const registration = await post("shop/register", { ...user, name: "Customer", role: "admin" });
  const { token, user: profile } = await registration.json();
  assert.equal(profile.role, "user");
  assert.equal((await request("orders", "GET", undefined, token)).status, 403);
  assert.equal((await request("products", "POST", {}, token)).status, 403);
  assert.equal((await post("auth", user)).status, 403);
  const result = await request("shop/orders", "POST", {
    items: [{ productId: "paris", quantity: 2 }],
    shippingInfo: { address: "Sample street", city: "Lahore", zip: "54000" }
  }, token);
  assert.equal(result.status, 201);
  assert.equal((await result.json()).total_cents, 125998);
  const other = await post("shop/register", { ...user, email: "other@example.com" });
  assert.deepEqual(await (await request("shop/orders", "GET", undefined, (await other.json()).token)).json(), []);
  assert.equal((await (await request("shop/orders", "GET", undefined, token)).json()).length, 1);
  const search = await fetch(base + "/api/shop/products?category=cars&search=chiron");
  assert.equal((await search.json()).total, 1);
});

test("admin manages products, categories and order status and can rotate credentials", async () => {
  const cookie = await signIn();
  const orderId = (await (await post("orders", order, cookie)).json()).order_id;
  assert.equal((await fetch(base + "/admin", { headers: { cookie } })).status, 403);
  await db.collection("users").updateOne({ email: user.email }, { $set: { role: "admin" } });
  const { token } = await (await post("auth", user)).json();
  assert.ok(token);
  const send = (path, method, body) => request(path, method, body, token);
  assert.equal((await send("categories", "POST", { name: "New" })).status, 201);
  const body = { name: "Test Set", category: "New", price: "12.99", description: "Demo", featured: true };
  const response = await send("products", "POST", body);
  assert.equal(response.status, 201);
  const { id } = await response.json();
  assert.equal((await send("categories/New", "DELETE")).status, 400);
  assert.equal((await send("products/" + id, "PUT", { price: 5 })).status, 200);
  assert.equal((await send("products/" + id, "DELETE")).status, 204);
  assert.equal((await send("categories/New", "DELETE")).status, 204);
  assert.equal((await send("orders/" + orderId + "/status", "PUT", { status: "shipped" })).status, 200);
  assert.equal((await (await send("orders/" + orderId, "GET")).json()).status, "shipped");
  assert.equal((await send("auth/change-password", "POST", {
    currentPassword: user.password, newPassword: "different-sample"
  })).status, 200);
  assert.equal((await send("orders", "GET")).status, 401);
});

test("legacy accounts still work and reseeding preserves saved data", async () => {
  const password_hash = await require("argon2").hash(user.password);
  await db.collection("users").insertOne({ email: user.email, password_hash });
  assert.equal((await post("auth/login", user)).status, 200);
  await db.collection("products").updateOne({ _id: "paris" }, { $set: { price_cents: 22 } });
  await seedMissing();
  assert.equal((await db.collection("products").findOne({ _id: "paris" })).price_cents, 22);
  assert.equal(await db.collection("users").countDocuments(), 1);
});
