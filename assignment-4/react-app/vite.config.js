import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const target = "http://127.0.0.1:" + (process.env.NODE_SHOP_PORT || process.env.PORT || 5000);
export default defineConfig({
  plugins: [react()], base: "/react-admin/",
  server: { proxy: { "/api": target, "/images": target } }
});
