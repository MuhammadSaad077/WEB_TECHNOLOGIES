function ensureIndex(db) {
  return db.collection("users").createIndex({ email: 1 }, { unique: true });
}

function create(db, email, passwordHash) {
  return db.collection("users").insertOne({ email, password_hash: passwordHash });
}

function findByEmail(db, email) {
  return db.collection("users").findOne({ email });
}

function findProfile(db, id) {
  return db.collection("users").findOne({ _id: id }, { projection: { email: 1 } });
}

module.exports = { ensureIndex, create, findByEmail, findProfile };
