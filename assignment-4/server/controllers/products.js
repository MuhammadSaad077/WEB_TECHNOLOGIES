const Product = require("../models/Product");
const Category = require("../models/Category");
const slugify = require("slugify");
const path = require("node:path");
const fs = require("node:fs/promises");
const { randomUUID } = require("node:crypto");

function publicProduct(p) {
  return {
    _id: p.id, id: p.id, name: p.name, slug: p.slug, image: p.image,
    category: p.category?.name || p.category, description: p.description,
    featured: p.featured, price: p.price_cents / 100
  };
}

async function catalog(query = {}) {
  const filter = {};
  if (query.category) {
    const category = await Category.findOne({ slug: String(query.category) });
    if (!category) return { products: [], page: 1, totalPages: 0, total: 0 };
    filter.category = category.id;
  }
  if (query.featured === "true") filter.featured = true;
  if (query.search) {
    const term = String(query.search).trim().slice(0, 100).replace(/[.*+?^$()|[\]{}\\]/g, "\\$&");
    filter.name = new RegExp(term, "i");
  }
  const page = Math.min(100000, Math.max(1, parseInt(query.page) || 1));
  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter).populate("category").sort("name").skip((page - 1) * 6).limit(6);
  return { products: products.map(publicProduct), page, total, totalPages: Math.ceil(total / 6) };
}

async function detail(req, res) {
  const p = await Product.findById(req.params.id).populate("category");
  if (!p) return res.status(404).json({ detail: "Product not found." });
  res.json(publicProduct(p));
}

function invalid(message) {
  throw Object.assign(new Error(message), { status: 400 });
}

async function saveProduct(id, body, file) {
  const product = id ? await Product.findById(id) : new Product();
  if (!product) throw Object.assign(new Error("Product not found."), { status: 404 });
  const { name, category, price, description, featured } = body;
  if (name !== undefined) product.name = String(name).trim();
  if (!id) product._id = slugify(product.name || "", { lower: true, strict: true }).slice(0, 52);
  if (!product.id) invalid("Enter a product name.");
  if (category !== undefined) {
    if (typeof category !== "string" || !await Category.exists({ _id: category })) invalid("Select a category.");
    product.category = category;
  }
  if (description !== undefined) product.description = String(description).trim();
  if (price !== undefined) {
    if (!/^\d{1,7}(\.\d{1,2})?$/.test(String(price))) invalid("Enter a valid price.");
    product.price_cents = Math.round(Number(price) * 100);
  }
  if (featured !== undefined) product.featured = [true, "on", "true"].includes(featured);
  await product.validate();
  if (file) {
    const b = file.buffer;
    let ext;
    if (b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") ext = "png";
    if (b.subarray(0, 3).toString("hex") === "ffd8ff") ext = "jpg";
    if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") ext = "webp";
    if (!ext) invalid("Upload a PNG, JPEG or WebP image.");
    const root = path.join(__dirname, "../../frontend/images/uploads");
    await fs.mkdir(root, { recursive: true });
    const filename = randomUUID() + "." + ext;
    await fs.writeFile(path.join(root, filename), b);
    product.image = "uploads/" + filename;
    try { return await product.save(); }
    catch (error) { await fs.unlink(path.join(root, filename)); throw error; }
  }
  return product.save();
}

async function deleteCategory(id) {
  if (await Product.exists({ category: id })) invalid("Move products out of this category first.");
  return Category.findByIdAndDelete(id);
}

module.exports = { catalog, publicProduct, detail, saveProduct, deleteCategory };
