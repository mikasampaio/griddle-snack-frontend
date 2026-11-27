import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AdminLayout } from "./components/layout/AdminLayout";
import { RequireAdmin, RequireAuth } from "./components/routing/guards";
import AdminCategories from "./pages/Admin/Categories";
import AdminOrders from "./pages/Admin/Orders";
import AdminPages from "./pages/Admin/Pages";
import ProductEditor from "./pages/Admin/ProductEditor";
import AdminProducts from "./pages/Admin/Products";
import AdminSettings from "./pages/Admin/Settings";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Home from "./pages/Home";
import LegalPage from "./pages/LegalPage";
import Login from "./pages/Login";
import MyOrders from "./pages/MyOrders";
import OrderTracking from "./pages/OrderTracking";
import ProductDetail from "./pages/ProductDetail";
import Products from "./pages/Products";
import Register from "./pages/Register";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Público */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/produtos" element={<Products />} />
        <Route path="/produto/:id" element={<ProductDetail />} />
        <Route path="/carrinho" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/pedido/:id" element={<OrderTracking />} />
        <Route
          path="/meus-pedidos"
          element={
            <RequireAuth>
              <MyOrders />
            </RequireAuth>
          }
        />
        <Route path="/cart" element={<Navigate to="/carrinho" replace />} />
        <Route path="/pagina/:slug" element={<LegalPage />} />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<Navigate to="/admin/pedidos" replace />} />
          <Route path="pedidos" element={<AdminOrders />} />
          <Route path="produtos" element={<AdminProducts />} />
          <Route path="produtos/novo" element={<ProductEditor />} />
          <Route path="produtos/:id/editar" element={<ProductEditor />} />
          <Route path="categorias" element={<AdminCategories />} />
          <Route path="paginas" element={<AdminPages />} />
          <Route path="paginas/:slug" element={<AdminPages />} />
          <Route path="configuracoes" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
