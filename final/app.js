require("dotenv").config();
const express = require("express");
const path = require("node:path");
const session = require("express-session");
const flash = require("connect-flash");
const connectDB = require("./db");
const shopRoutes = require("./routes/shop");
const adminRoutes = require("./routes/admin");
const cartRoutes = require("./routes/cart");
const customerRoutes = require("./routes/customer");
const Customer = require("./models/Customer");

if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) {
  console.error("Set ADMIN_PASSWORD and SESSION_SECRET in your .env file.");
  process.exit(1);
}

const app = express();
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.locals.cartCount = 0;
app.locals.customer = null;
app.locals.isAdmin = false;
app.locals.isAdminPage = false;
app.locals.successMessages = [];
app.locals.errorMessages = [];
app.use(express.urlencoded({ extended: false }));
app.use(session({
  name: "brickshop.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", maxAge: 2 * 60 * 60 * 1000 }
}));
app.use(flash());
app.use((req, res, next) => {
  res.locals.cartCount = (req.session?.cart || []).reduce((sum, item) => sum + item.quantity, 0);
  res.locals.customer = req.session?.customer || null;
  res.locals.isAdmin = req.session?.isAdmin === true;
  res.locals.isAdminPage = req.path === "/admin" || req.path.startsWith("/admin/");
  res.locals.successMessages = req.flash("success");
  res.locals.errorMessages = req.flash("error");
  next();
});

app.use("/cart", cartRoutes);
app.use("/admin", adminRoutes);
app.use("/", customerRoutes);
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
    message: "Please try again later.",
    customer: req.session?.customer || null
  }, (renderError, html) => {
    if (renderError) {
      console.error("Error page rendering failed:", renderError);
      return res.status(500).type("text").send("Something went wrong. Check the server terminal.");
    }
    res.send(html);
  });
});

const PORT = process.env.PORT || 3000;
connectDB().then(() => Customer.init()).then(() => {
  app.listen(PORT, () => console.log("BrickShop running at http://localhost:" + PORT));
}).catch(error => {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
});
