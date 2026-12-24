require("dotenv").config();
const express = require("express");
const path = require("node:path");
const connectDB = require("./db");
const shopRoutes = require("./routes/shop");

const app = express();
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));
app.use("/", shopRoutes);

const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log("BrickShop running at http://localhost:" + PORT));
}).catch(error => {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
});
