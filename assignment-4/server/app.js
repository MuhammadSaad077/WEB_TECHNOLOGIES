const path = require("node:path");
const express = require("express");
const layouts = require("express-ejs-layouts");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const settings = require("./config/settings");
const { loadUser, ensureAuthenticated, ensureAdmin } = require("./middlewares/auth");

function createApp(connection) {
  const app = express();
  app.disable("x-powered-by");
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "views"));
  app.use(layouts);
  app.use(express.static(path.join(__dirname, "../frontend"), { index: false }));
  const dist = path.join(__dirname, "../react-app/dist");
  app.use("/react-admin", express.static(dist));
  app.get("/react-admin{/*path}", (req, res) => res.sendFile(path.join(dist, "index.html")));
  app.get("/docs", (req, res) => res.sendFile(path.join(__dirname, "docs.html")));
  app.use(require("./middlewares/logger"));
  app.use("/api", cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"] }),
    require("./middlewares/requestTiming"));
  app.use(express.json({ limit: "32kb" }));
  app.use(express.urlencoded({ extended: false, limit: "32kb" }));
  app.use(cookieParser(settings.sessionSecret));
  app.use(session({
    name: "brickshop.sid", secret: settings.sessionSecret,
    store: MongoStore.create({ client: connection.getClient(), dbName: connection.name,
      collectionName: "web_sessions" }),
    resave: false, saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "strict", secure: settings.secure, maxAge: 8 * 3600000 }
  }));
  app.use(loadUser);
  app.use("/api/auth", require("./routes/api/auth"));
  app.use("/api/products", require("./routes/api/products"));
  app.use("/api/categories", require("./routes/api/categories"));
  app.use("/api/orders", require("./routes/api/orders"));
  app.use("/api/shop", require("./routes/api/shop"));
  app.use("/api", (req, res) => res.status(404).json({ detail: "Unknown API route." }));

  app.use(require("./middlewares/global"));
  app.use("/auth", require("./routes/auth"));
  app.use("/cart", require("./routes/shop/cart").router);
  app.use("/admin", ensureAuthenticated, ensureAdmin, require("./routes/admin"));
  app.use("/", require("./routes/shop"));
  app.use((req, res) => res.status(404).render("missing", { title: "Page not found" }));
  app.use(require("./middlewares/errorHandler"));
  return app;
}
module.exports = createApp;
