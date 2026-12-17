import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
const Products = lazy(() => import("./pages/Products"));
const Categories = lazy(() => import("./pages/Categories"));
const Orders = lazy(() => import("./pages/Orders"));
const Password = lazy(() => import("./pages/Password"));

export default function App() {
  const { user, checking } = useAuth();
  if (checking) return <CircularProgress aria-label="Checking account" />;
  if (!user) return <Routes><Route path="/login" element={<Login />} />
    <Route path="*" element={<Navigate replace to="/login" />} /></Routes>;
  return <Layout><Suspense fallback={<CircularProgress />}>
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/products" element={<Products />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/change-password" element={<Password />} />
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  </Suspense></Layout>;
}
