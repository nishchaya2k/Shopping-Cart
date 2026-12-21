import React, { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { useDispatch } from "react-redux";

import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import SinglePage from "./pages/singlePage/SinglePage";
import SellerRegister from "./pages/seller/SellerRegister";
import SellerDashboard from "./pages/seller/SellerDashboard";
import SellerProductForm from "./pages/seller/SellerProductForm";
import SellerOrders from "./pages/seller/SellerOrders";
import SellerOrderDetail from "./pages/seller/SellerOrderDetail";
import AssistantWidget from "./components/Assistant/AssistantWidget";
import { loadCurrentUser } from "./redux/Slices/AuthSlice";

/**
 * Root layout. Each route owns its own Navbar so the navbar can wire
 * page-specific state (e.g. the Home page passes the search value into it).
 *
 * Browsing is open to guests. Checkout and orders ask you to sign in.
 */
const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadCurrentUser());
  }, [dispatch]);

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/products/:id" element={<SinglePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:orderId" element={<OrderDetail />} />
        <Route path="/seller/register" element={<SellerRegister />} />
        <Route path="/seller" element={<SellerDashboard />} />
        <Route path="/seller/products/new" element={<SellerProductForm />} />
        <Route
          path="/seller/products/:productId/edit"
          element={<SellerProductForm />}
        />
        <Route path="/seller/orders" element={<SellerOrders />} />
        <Route path="/seller/orders/:orderId" element={<SellerOrderDetail />} />
      </Routes>
      <AssistantWidget />
    </>
  );
};

export default App;
