import { Button, TextField, Paper } from "@mui/material";
import { enqueueSnackbar } from "notistack";
import api, { message } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Password() {
  const { logout } = useAuth();
  async function submit(event) {
    event.preventDefault();
    try {
      await api.post("/auth/change-password", Object.fromEntries(new FormData(event.currentTarget)));
      enqueueSnackbar("Password changed. Sign in again.", { variant: "success" });
      logout();
    } catch (error) { enqueueSnackbar(message(error), { variant: "error" }); }
  }
  return <><h1>Change password</h1>
    <Paper component="form" className="editor" onSubmit={submit}>
      <TextField label="Current password" type="password" name="currentPassword" required />
      <TextField label="New password" type="password" name="newPassword" required />
      <Button variant="contained" type="submit">Update password</Button>
    </Paper>
  </>;
}
