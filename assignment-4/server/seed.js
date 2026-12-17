const { connect, seedMissing } = require("./config/database");
const mongoose = require("mongoose");

connect().then(seedMissing)
  .then(() => console.log("Added missing BrickShop sets. Existing orders and users were kept."))
  .catch(error => { console.error("Seed failed:", error.name); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
