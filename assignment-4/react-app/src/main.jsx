import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { createTheme, ThemeProvider, CssBaseline } from "@mui/material";
import { SnackbarProvider } from "notistack";
import { AuthProvider } from "./context/AuthContext";
import App from "./App";
import "./index.css";

const theme = createTheme({
  palette: { primary: { main: "#102248" }, background: { default: "#f5f7fc" } },
  shape: { borderRadius: 12 },
  typography: { button: { textTransform: "none", fontWeight: 700 } }
});
createRoot(document.getElementById("root")).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <SnackbarProvider maxSnack={2}>
      <BrowserRouter basename="/react-admin">
        <AuthProvider><App /></AuthProvider>
      </BrowserRouter>
    </SnackbarProvider>
  </ThemeProvider>
);
