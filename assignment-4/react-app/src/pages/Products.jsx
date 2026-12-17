import { useState } from "react";
import { Button, TextField, Checkbox, FormControlLabel, Dialog, DialogContent, DialogTitle, Paper } from "@mui/material";
import useStore from "../services/useStore";

export default function Products() {
  const { rows, save } = useStore("/products");
  const { rows: categories } = useStore("/categories");
  const [item, edit] = useState(null);
  async function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    data.set("featured", String(data.has("featured")));
    if (!data.get("image").size) data.delete("image");
    if (await save(item.id ? "put" : "post", item.id ? "/" + item.id : "", data)) edit(null);
  }
  return <>
    <h1>Products</h1>
    <Button variant="contained" onClick={() => edit({})}>Add product</Button>
    {rows.map(p => <Paper key={p.id} className="line">
      <img src={"/images/" + p.image} alt="" width="64" height="64" />
      <strong>{p.name} {p.featured && "★"}</strong><span>{p.category}</span>€{p.price.toFixed(2)}
      <Button onClick={() => edit(p)}>Edit</Button>
      <Button color="error" onClick={() => confirm("Delete " + p.name + "?") && save("delete", "/" + p.id)}>Delete</Button>
    </Paper>)}
    {item && <Dialog open onClose={() => edit(null)}>
      <DialogTitle>{item.id ? "Edit product" : "New product"}</DialogTitle>
      <DialogContent>
        <form className="fields" onSubmit={submit}>
          <TextField label="Name" name="name" defaultValue={item.name} required />
          <label>Category<select name="category" defaultValue={item.category} required>
            {categories.map(c => <option key={c._id}>{c.name}</option>)}
          </select></label>
          <TextField label="Price (€)" type="number" name="price" defaultValue={item.price}
            slotProps={{ htmlInput: { min: 0, step: ".01" } }} required />
          <TextField label="Description" multiline name="description" defaultValue={item.description} required />
          <label>Image (up to 2 MB)<input type="file" name="image" accept="image/jpeg,image/png,image/webp" /></label>
          <FormControlLabel label="Featured" control={<Checkbox name="featured" defaultChecked={!!item.featured} />} />
          <Button type="submit" variant="contained">Save product</Button>
          <Button onClick={() => edit(null)}>Cancel</Button>
        </form>
      </DialogContent>
    </Dialog>}
  </>;
}
