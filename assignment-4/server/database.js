const { MongoClient } = require("mongodb");
const catalog = require("./seed");

async function connect(name) {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db(name);
    await db.command({ ping: 1 });
    // Insert missing sets without overwriting prices or existing orders.
    for (const product of catalog) {
      await db.collection("products").updateOne(
        { _id: product._id }, { $setOnInsert: product }, { upsert: true }
      );
    }
    await db.collection("users").createIndex({ email: 1 }, { unique: true });
    await db.collection("sessions").createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
    return { db, client };
  } catch (error) {
    await client.close();
    throw error;
  }
}

module.exports = connect;
