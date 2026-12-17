const { connect } = require("./config/database");
const mongoose = require("mongoose");
const User = require("./models/User");
const { randomBytes } = require("node:crypto");

async function createAdmin() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email || "")) {
    throw new Error("Run npm run admin -- your-email@example.com");
  }
  await connect();
  if (await User.exists({ email })) throw new Error("Choose an unused email address.");
  const password = randomBytes(15).toString("base64url");
  const admin = new User({ name: "Store manager", email, role: "admin" });
  await admin.setPassword(password);
  await admin.save();
  console.log("Admin created. Save this password privately and change it after login:", password);
}
createAdmin().catch(error => {
  console.error(error.name === "Error" ? error.message : error.name);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
