require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./db");
const Product = require("./models/Product");
const { P } = require("./numbers");

const products = [
  { name: "Eiffel Tower", price: 629.99, category: "LEGO Icons", image: "/images/ET1.jpg", description: "Build a detailed display model of the Paris landmark, with its iconic lattice structure.", stock: 10 },
  { name: "Millennium Falcon", price: 169.99, category: "LEGO Star Wars", image: "/images/mellenium.jpg", description: "Build the famous starship and recreate your favourite space adventures.", stock: 4 },
  { name: "Orchid", price: 49.99, category: "LEGO Botanicals", image: "/images/orchid.jpg", description: "A decorative brick-built floral arrangement for the home.", stock: 12 },
  { name: "Lamborghini Sián", price: 449.99, category: "LEGO Technic", image: "/images/lambo.jpg", description: "A detailed supercar model featuring a distinctive lime-green finish.", stock: 0 },
  { name: "Hogwarts Castle", price: 149.99, category: "LEGO Harry Potter", image: "/images/castle.jpg", description: "Explore the magical castle with towers and familiar architectural details.", stock: 6 },
  { name: "Tokyo Skyline", price: 59.99, category: "LEGO Architecture", image: "/images/skyline.jpg", description: "Celebrate Tokyo with a colourful city-inspired display model.", stock: 8 },
  { name: "Bugatti Chiron", price: 24.99, category: "LEGO Speed Champions", image: "/images/bugati.jpg", description: "Build a compact model of the iconic Bugatti sports car.", stock: 3 },
  { name: "Classic Brick Box", price: 34.99, category: "LEGO Classic", image: "/images/brick_box.jpg", description: "A colourful assortment of bricks for creative building and play.", stock: 20 },
  { name: "Classic Minifigure", price: 9.99, category: "LEGO Classic", image: "/images/image-2.avif", description: "An iconic red-shirt and blue-cap figure for a brick collection.", stock: 5 },
  { name: "Ferrari Sports Car", price: 29.99, category: "LEGO Speed Champions", image: "/images/image-6.jpg", description: "A red racing car with sporty details for the display shelf.", stock: 0 }
];

async function seed() {
  try {
    await connectDB();
    await Product.deleteMany({});
    await Product.insertMany(products.slice(0, P));
    console.log("Seeded " + P + " products");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
