const { MongoClient } = require("mongodb");
const catalog = require("../data/products");
const Product = require("../models/product");
const User = require("../models/user");
const Session = require("../models/session");

async function connect(name) {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db(name);
    await db.command({ ping: 1 });
    await Product.seedMissing(db, catalog);
    await User.ensureIndex(db);
    await Session.ensureIndex(db);
    return { db, client };
  } catch (error) {
    await client.close();
    throw error;
  }
}

module.exports = connect;
