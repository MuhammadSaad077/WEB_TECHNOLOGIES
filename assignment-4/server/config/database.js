const settings = require("./settings");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const User = require("../models/User");
const Category = require("../models/Category");
const products = require("../data/seed");

const featured = new Set(["paris", "chiron", "blossom", "castle"]);

async function seedMissing() {
  for (const item of products) {
    if (await Product.exists({ _id: item._id })) continue;
    if (!await Category.exists({ _id: item.category })) {
      await Category.create({ name: item.category });
    }
    await Product.create({ ...item, featured: featured.has(item._id) });
  }
}

async function connect(dbName = settings.dbName) {
  await mongoose.connect(settings.uri, { dbName, serverSelectionTimeoutMS: 5000 });
  await Promise.all([Category.init(), Product.init(), User.init()]);
  // Upgrade the original eight sets once. Admin deletions survive restarts.
  const migrations = mongoose.connection.collection("migrations");
  if (!await migrations.findOne({ _id: "store-v2" })) {
    for (const product of await Product.find({ slug: { $exists: false } })) {
      if (!await Category.exists({ _id: product.category })) {
        await Category.create({ name: product.category });
      }
      product.featured = featured.has(product.id);
      await product.save();
    }
    await seedMissing();
    await migrations.insertOne({ _id: "store-v2" });
  }
  return mongoose.connection;
}
module.exports = { connect, seedMissing };
