import { Button, Paper, TextField } from "@mui/material";
import useStore from "../services/useStore";

export default function Categories() {
  const { rows, save } = useStore("/categories");
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (await save("post", "", Object.fromEntries(new FormData(form)))) form.reset();
  }
  return <><h1>Categories</h1>
    <Paper component="form" className="line" onSubmit={submit}>
      <TextField name="name" label="Category name" required />
      <TextField name="description" label="Description" />
      <Button variant="contained" type="submit">Add category</Button>
    </Paper>
    {rows.map(c => <Paper className="line" key={c._id}>
      <strong>{c.name}</strong>{c.description}
      <Button color="error" onClick={() => confirm("Delete category?") && save("delete", "/" + encodeURIComponent(c._id))}>Delete</Button>
    </Paper>)}
  </>;
}
