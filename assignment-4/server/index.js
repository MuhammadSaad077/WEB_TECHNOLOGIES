const path = require("node:path");
const fs = require("node:fs");
const connect = require("./config/database");
const createApp = require("./app");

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
