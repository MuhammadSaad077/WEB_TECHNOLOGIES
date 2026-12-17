import { useState } from "react";
import { Alert, Paper, TextField, Button } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { message } from "../services/api";

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    try { await login(Object.fromEntries(new FormData(event.currentTarget))); }
    catch (e) { setError(message(e)); }
  }
  return <Paper component="form" className="editor login" onSubmit={submit}>
    <small>BRICKSHOP / REACT ADMIN</small><h1>Sign in</h1>
    {error && <Alert severity="error">{error}</Alert>}
    <TextField type="email" label="Email" name="email" required />
    <TextField label="Password" name="password" type="password" required />
    <Button variant="contained" type="submit">Sign in</Button>
    <a href="/">← Back to BrickShop</a>
  </Paper>;
}
