const emailPattern = /^[^\s@.]+(?:\.[^\s@.]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

function credentials(req, res, next) {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || email.length > 254 || !emailPattern.test(email.trim()) ||
      typeof password !== "string" || !password.trim() || password.length < 8 ||
      password.length > 128) {
    return res.status(400).json({ detail: "Use a valid email and an 8–128 character password." });
  }
  req.body.email = email.trim().toLowerCase();
  next();
}

const phonePattern = /^(0|\+92[ -]?)3[0-9]{2}[ -]?[0-9]{7}$/;

function hasFields(value, fields) {
  return value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === fields.length && fields.every(key => Object.hasOwn(value, key));
}

function validItem(item) {
  return hasFields(item, ["id", "quantity"]) && typeof item.id === "string" &&
    item.id.length > 0 && item.id.length <= 64 && Number.isInteger(item.quantity) &&
    item.quantity >= 1 && item.quantity <= 999;
}

function validDelivery(info) {
  const limits = { name: 100, email: 254, phone: 20, address: 500 };
  if (!hasFields(info, Object.keys(limits))) return false;
  for (const [key, max] of Object.entries(limits)) {
    if (typeof info[key] !== "string") return false;
    info[key] = info[key].trim();
    if (!info[key] || info[key].length > max) return false;
  }
  return emailPattern.test(info.email) && phonePattern.test(info.phone);
}

function validateOrder(req, res, next) {
  const { items, delivery } = req.body || {};
  if (!hasFields(req.body, ["items", "delivery"]) || !Array.isArray(items) ||
      items.length < 1 || items.length > 100 || !items.every(validItem) ||
      !validDelivery(delivery)) {
    return res.status(400).json({ detail: "Check your cart and delivery details." });
  }
  const ids = items.map(item => item.id);
  if (new Set(ids).size !== ids.length) {
    return res.status(400).json({ detail: "Combine duplicate items into one quantity." });
  }
  next();
}

module.exports = { credentials, validateOrder, validItem };
