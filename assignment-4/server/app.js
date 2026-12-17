const path = require("node:path");
const express = require("express");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const settings = require("./config/settings");

function createApp(connection) {
  const app = express();
  app.disable("x-powered-by");

  // The browser and API share one origin, so fetch sends the session cookie.
  app.use(express.static(path.join(__dirname, "../frontend")));
  app.use("/api", require("./middlewares/logger"), require("./middlewares/requestTiming"));
  app.use("/api", express.json({ limit: "32kb" }));
  app.use("/api", session({
    name: "brickshop.sid",
    secret: settings.sessionSecret,
    store: MongoStore.create({
      client: connection.getClient(), dbName: connection.name, collectionName: "web_sessions"
    }),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "strict", secure: settings.secure, maxAge: 8 * 3600000 }
  }));

  app.use("/api/products", require("./routes/api/products"));
  app.use("/api/auth", require("./routes/api/auth"));
  app.use("/api/orders", require("./routes/api/orders"));
  app.use("/api", (req, res) => res.status(404).json({ detail: "Unknown API route." }));
  app.use(require("./middlewares/errorHandler"));
  return app;
}
module.exports = createApp;
