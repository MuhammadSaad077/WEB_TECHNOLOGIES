const crypto = require("node:crypto");

const lifetime = 8 * 60 * 60 * 1000;

function ensureIndex(db) {
  return db.collection("sessions").createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
}

function digest(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function create(db, userId) {
  const token = crypto.randomBytes(32).toString("base64url");
  await db.collection("sessions").insertOne({
    _id: digest(token), user_id: userId, expires_at: new Date(Date.now() + lifetime)
  });
  return token;
}

function findActive(db, token) {
  if (typeof token !== "string") return null;
  // MongoDB's TTL cleanup can run after the session has already expired.
  return db.collection("sessions").findOne({
    _id: digest(token), expires_at: { $gt: new Date() }
  });
}

function revoke(db, token) {
  if (typeof token === "string") {
    return db.collection("sessions").deleteOne({ _id: digest(token) });
  }
}

module.exports = { lifetime, ensureIndex, create, findActive, revoke };
