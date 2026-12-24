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

app.use((req, res) => {
  res.status(404).render("error", {
    title: "Page not found", status: 404,
    message: "The page you requested does not exist."
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).render("error", {
    title: "Something went wrong", status: 500,
    message: "Please try again later."
  });
});

const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log("BrickShop running at http://localhost:" + PORT));
}).catch(error => {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
});
