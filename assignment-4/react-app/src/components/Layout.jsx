import { NavLink } from "react-router-dom";
import { Container, Button } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children }) {
  const { logout, user } = useAuth();
  return <>
    <header><nav>
      <a className="brand" href="/">BRICK<br />SHOP</a>
      <NavLink end to="/">Overview</NavLink>
      <NavLink to="/products">Products</NavLink>
      <NavLink to="/categories">Categories</NavLink>
      <NavLink to="/orders">Orders</NavLink>
      <NavLink to="/change-password">Password</NavLink>
      <Button startIcon={<LogoutIcon />} onClick={logout}>Sign out</Button>
    </nav></header>
    <Container maxWidth="lg" component="main">
      <small>BRICKSHOP ADMIN &nbsp; / &nbsp; {user.email}</small>
      {children}
    </Container>
  </>;
}
