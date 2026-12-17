const { port } = require("./config/settings");
const { connect } = require("./config/database");
const createApp = require("./app");
const mongoose = require("mongoose");

async function start() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid port");
  const connection = await connect();
  const server = createApp(connection).listen(port, "127.0.0.1", error => {
    if (error) {
      console.error("Cannot listen on port", port, error.code);
      process.exitCode = 1;
      return connection.close();
    }
    console.log("BrickShop http://127.0.0.1:" + port);
  });
  const stop = () => server.close(() => connection.close());
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}

start().catch(error => {
  console.error("Check MongoDB and configuration.", error.name, error.code || "");
  process.exitCode = 1;
  return mongoose.disconnect();
});
