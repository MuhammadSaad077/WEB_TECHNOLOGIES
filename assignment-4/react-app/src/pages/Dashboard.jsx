import { Paper } from "@mui/material";
import { Link } from "react-router-dom";
import useStore from "../services/useStore";

export default function Dashboard() {
  const { rows: products } = useStore("/products");
  const { rows: categories } = useStore("/categories");
  const { rows: orders } = useStore("/orders");
  return <><h1>Store overview</h1>
    <div className="stats">
      {Object.entries({ products, categories, orders }).map(([key, data]) =>
        <Paper key={key} component={Link} to={"/" + key} className="stat">
          <small>{key.toUpperCase()}</small><strong>{data.length}</strong>Manage →
        </Paper>)}
    </div>
    <h2>Recent orders</h2>
    {!orders.length && <p>No orders yet.</p>}
    {orders.slice(0, 5).map(order => <Paper className="line" key={order._id}>
      <strong>{order.user_id?.email}</strong>{order.status} · €{(order.total_cents / 100).toFixed(2)}
    </Paper>)}
  </>;
}
