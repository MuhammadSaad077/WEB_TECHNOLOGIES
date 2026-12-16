const express = require("express");
const cors = require("cors");
const path = require("node:path");

const api = express();
const products = [
  { id: "paris", name: "Eiffel Tower", price: 629.99 },
  { id: "falcon", name: "Millennium Falcon", price: 169.99 },
  { id: "blossom", name: "Spring Garden", price: 49.99 },
  { id: "sian", name: "Lamborghini Sián", price: 449.99 },
  { id: "castle", name: "Hogwarts Castle", price: 149.99 }
];

api.use(cors({
  origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
  methods: ["GET"]
}));
api.get("/api/products", (req, res) => res.status(200).json(products));

// The separate website keeps the two origins visible in the Network panel.
const site = express();
site.use(express.static(path.join(__dirname, "site")));

if (require.main === module) {
  api.listen(8000, "127.0.0.1", () => console.log("API http://127.0.0.1:8000/api/products"));
  site.listen(5500, "127.0.0.1", () => console.log("Website http://127.0.0.1:5500"));
}

module.exports = api;
