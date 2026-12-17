const path = require("node:path");
const express = require("express");
const cookieParser = require("cookie-parser");
const requestTiming = require("./middleware/requestTiming");
const errorHandler = require("./middleware/errorHandler");
const products = require("./routes/products");
const auth = require("./routes/auth");
const orders = require("./routes/orders");

function createApp(db) {
  const app = express();
  app.locals.db = db;
  app.disable("x-powered-by");
  app.use("/api", requestTiming, express.json({ limit: "32kb" }), cookieParser());

  app.use("/api/products", products);
  app.use("/api/auth", auth);
  app.use("/api/orders", orders);
  app.use("/api", (req, res) => res.status(404).json({ detail: "Unknown API route." }));
  app.get("/docs", (req, res) => res.sendFile(path.join(__dirname, "docs.html")));
  app.use(express.static(path.join(__dirname, "../frontend")));

  app.use(errorHandler);
  return app;
}

module.exports = createApp;
