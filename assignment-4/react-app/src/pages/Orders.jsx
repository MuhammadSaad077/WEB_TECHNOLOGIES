import { Paper } from "@mui/material";
import useStore from "../services/useStore";

export default function Orders() {
  const { rows, save } = useStore("/orders");
  return <><h1>Orders</h1>
    {!rows.length && <p>No orders yet.</p>}
    {rows.map(o => <Paper className="line" key={o._id}>
      <details><summary>{o._id.slice(-8)} · {o.user_id?.email}</summary>
        <p>{o.delivery.name} · {o.delivery.phone} · {o.delivery.address} {o.delivery.city} {o.delivery.zip}</p>
        {o.items.map(i => <p key={i.id}>{i.name || i.id} × {i.quantity} · €{(i.unit_cents / 100).toFixed(2)} each</p>)}
      </details>
      <b>€{(o.total_cents / 100).toFixed(2)}</b>
      <select aria-label="Order status" value={o.status}
        onChange={e => save("put", "/" + o._id + "/status", { status: e.target.value })}>
        {["pending", "shipped", "delivered", "cancelled"].map(status => <option key={status}>{status}</option>)}
      </select>
    </Paper>)}
  </>;
}
