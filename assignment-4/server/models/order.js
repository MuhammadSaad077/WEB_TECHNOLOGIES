async function create(db, userId, items, delivery) {
  const total = items.reduce((sum, row) => sum + row.quantity * row.unit_cents, 0);
  const order = {
    user_id: userId, items, total_cents: total,
    currency: "EUR", delivery, created_at: new Date()
  };
  const result = await db.collection("orders").insertOne(order);
  return {
    order_id: result.insertedId.toString(), total_cents: total
  };
}

module.exports = { create };
