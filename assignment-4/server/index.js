const path = require("node:path");
const fs = require("node:fs");
const express = require("express");
const cookieParser = require("cookie-parser");
const onHeaders = require("on-headers");
const { MongoError } = require("mongodb");
const connect = require("./database");
const { auth } = require("./auth");
const orders = require("./orders");

function requestTiming(req, res, next) {
  const start = performance.now();
  res.set("Cache-Control", "no-store");
  onHeaders(res, () => {
    const elapsed = (performance.now() - start).toFixed(2);
    res.set("Server-Timing", "app;dur=" + elapsed);
  });
  next();
}

function publicProduct(p) {
  return {
    id: p._id, name: p.name, category: p.category, price: p.price_cents / 100,
    image: p.image, description: p.description
  };
}

function createApp(db) {
  const app = express();
  app.locals.db = db;
  app.disable("x-powered-by");
  app.use("/api", requestTiming, express.json({ limit: "32kb" }), cookieParser());

  app.get("/api/products", async (req, res) => {
    const products = await db.collection("products").find().toArray();
    res.json(products.map(publicProduct));
  });
  app.get("/api/products/:id", async (req, res) => {
    const product = await db.collection("products").findOne({ _id: req.params.id });
    if (!product) return res.status(404).json({ detail: "Product not found." });
    res.json(publicProduct(product));
  });

  app.use("/api/auth", auth);
  app.use("/api/orders", orders);
  app.use("/api", (req, res) => res.status(404).json({ detail: "Unknown API route." }));
  app.get("/docs", (req, res) => res.sendFile(path.join(__dirname, "docs.html")));
  app.use(express.static(path.join(__dirname, "../frontend")));

  // Express 5 forwards rejected async handlers here. Never echo credentials.
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof MongoError) {
      return res.status(503).json({ detail: "Database unavailable. Try again." });
    }
    if (err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({ detail: "Invalid request." });
    }
    res.status(500).json({ detail: "Could not process the request." });
  });
  return app;
}

async function start() {
  const file = path.join(__dirname, "../.env");
  if (fs.existsSync(file)) process.loadEnvFile(file);
  const port = Number(process.env.PORT || 8000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid port");
  const { db, client } = await connect(process.env.MONGODB_DB || "brickshop_a4");
  const server = createApp(db).listen(port, "127.0.0.1", async error => {
    if (error) {
      console.error("Cannot listen on port", port, error.code);
      process.exitCode = 1;
      await client.close();
      return;
    }
    console.log("BrickShop http://127.0.0.1:" + port);
  });
  const stop = () => server.close(() => client.close());
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}

if (require.main === module) {
  start().catch(error => {
    console.error("Startup failed. Check MongoDB and configuration.", error.name);
    process.exitCode = 1;
  });
}
module.exports = createApp;
