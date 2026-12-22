import { lazy } from "react";
import Home from "./pages/Home";

/**
 * Every page and its URL. Home is in the main bundle because most visits
 * start there; the other pages are separate files, downloaded the first
 * time someone opens them.
 */
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Login = lazy(() => import("./pages/Login"));
const OrderDetail = lazy(() => import("./pages/OrderDetail"));
const Orders = lazy(() => import("./pages/Orders"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Register = lazy(() => import("./pages/Register"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const SellerDashboard = lazy(() => import("./pages/seller/SellerDashboard"));
const SellerOrderDetail = lazy(
  () => import("./pages/seller/SellerOrderDetail"),
);
const SellerOrders = lazy(() => import("./pages/seller/SellerOrders"));
const SellerProductForm = lazy(
  () => import("./pages/seller/SellerProductForm"),
);
const SellerRegister = lazy(() => import("./pages/seller/SellerRegister"));

export const ROUTES = [
  // Shop (open to guests)
  { path: "/", element: <Home /> },
  { path: "/products/:id", element: <ProductDetail /> },
  { path: "/cart", element: <Cart /> },
  { path: "/wishlist", element: <Wishlist /> },

  // Account
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },

  // Buying (asks guests to sign in)
  { path: "/checkout", element: <Checkout /> },
  { path: "/orders", element: <Orders /> },
  { path: "/orders/:orderId", element: <OrderDetail /> },

  // Selling
  { path: "/seller/register", element: <SellerRegister /> },
  { path: "/seller", element: <SellerDashboard /> },
  { path: "/seller/products/new", element: <SellerProductForm /> },
  {
    path: "/seller/products/:productId/edit",
    element: <SellerProductForm />,
  },
  { path: "/seller/orders", element: <SellerOrders /> },
  { path: "/seller/orders/:orderId", element: <SellerOrderDetail /> },
];
