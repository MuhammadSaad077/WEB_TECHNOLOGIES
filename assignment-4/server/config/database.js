const settings = require("./settings");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const User = require("../models/User");
const catalog = require("../data/seed");

async function seedMissing() {
  // Preserve existing records, including prices edited in MongoDB.
  for (const product of catalog) {
    await Product.updateOne(
      { _id: product._id }, { $setOnInsert: product }, { upsert: true }
    );
  }
}

async function connect(dbName = settings.dbName) {
  await mongoose.connect(settings.uri, { dbName, serverSelectionTimeoutMS: 5000 });
  await User.init();
  await seedMissing();
  return mongoose.connection;
}
module.exports = { connect, seedMissing };
