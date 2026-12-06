import React, { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { useDispatch } from "react-redux";

import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SinglePage from "./pages/singlePage/SinglePage";
import { loadCurrentUser } from "./redux/Slices/AuthSlice";

/**
 * Root layout. Each route owns its own Navbar so the navbar can wire
 * page-specific state (e.g. the Home page passes the search value into it).
 *
 * Every page is open to guests. Signing in is optional.
 */
const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadCurrentUser());
  }, [dispatch]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/products/:id" element={<SinglePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
};

export default App;
