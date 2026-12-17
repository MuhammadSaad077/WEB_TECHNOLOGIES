const fs = require("node:fs");
const path = require("node:path");
const { randomBytes } = require("node:crypto");
const file = path.join(__dirname, "../../.env");
if (process.env.NODE_ENV !== "test" && fs.existsSync(file)) process.loadEnvFile(file);
process.env.NODE_CONFIG_DIR = __dirname;
const config = require("config");

// Keep the original Assignment 4 environment variables working.
function secret(key) {
  const value = config.get(key);
  if (process.env.NODE_ENV === "production" && value.length < 32) {
    throw new Error("Set a strong " + key + " before starting in production.");
  }
  return value || randomBytes(32).toString("hex");
}
module.exports = {
  uri: process.env.NODE_SHOP_MONGO_URI || process.env.MONGODB_URI || config.get("mongoURI"),
  dbName: process.env.NODE_SHOP_MONGO_URI ? undefined : process.env.MONGODB_DB,
  port: Number(process.env.NODE_SHOP_PORT || process.env.PORT || config.get("port")),
  sessionSecret: secret("sessionSecret"),
  jwtSecret: secret("jwtSecret"),
  secure: process.env.COOKIE_SECURE === "1"
};
