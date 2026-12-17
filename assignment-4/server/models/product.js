async function seedMissing(db, catalog) {
  // Keep edited prices when the server restarts.
  for (const product of catalog) {
    await db.collection("products").updateOne(
      { _id: product._id }, { $setOnInsert: product }, { upsert: true }
    );
  }
}

function findAll(db) {
  return db.collection("products").find().toArray();
}

function findById(db, id) {
  return db.collection("products").findOne({ _id: id });
}

function findPrices(db, ids) {
  return db.collection("products").find(
    { _id: { $in: ids } }, { projection: { price_cents: 1 } }
  ).toArray();
}

module.exports = { seedMissing, findAll, findById, findPrices };
