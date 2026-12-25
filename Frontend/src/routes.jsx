import { lazy } from "react";
import HomePage from "./pages/HomePage";

/**
 * Every page and its URL. Home is in the main bundle because most visits
 * start there; the other pages are separate files, downloaded the first
 * time someone opens them.
 */
const CartPage = lazy(() => import("./pages/CartPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const OrderDetailPage = lazy(() => import("./pages/OrderDetailPage"));
const OrdersPage = lazy(() => import("./pages/OrdersPage"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const WishlistPage = lazy(() => import("./pages/WishlistPage"));
const SellerDashboardPage = lazy(() => import("./pages/SellerDashboardPage"));
const SellerOrderDetailPage = lazy(
  () => import("./pages/SellerOrderDetailPage"),
);
const SellerOrdersPage = lazy(() => import("./pages/SellerOrdersPage"));
const SellerProductFormPage = lazy(
  () => import("./pages/SellerProductFormPage"),
);
const SellerRegisterPage = lazy(() => import("./pages/SellerRegisterPage"));

export const ROUTES = [
  // Shop (open to guests)
  { path: "/", element: <HomePage /> },
  { path: "/products/:id", element: <ProductDetailPage /> },
  { path: "/cart", element: <CartPage /> },
  { path: "/wishlist", element: <WishlistPage /> },

  // Account
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },

  // Buying (asks guests to sign in)
  { path: "/checkout", element: <CheckoutPage /> },
  { path: "/orders", element: <OrdersPage /> },
  { path: "/orders/:orderId", element: <OrderDetailPage /> },

  // Selling
  { path: "/seller/register", element: <SellerRegisterPage /> },
  { path: "/seller", element: <SellerDashboardPage /> },
  { path: "/seller/products/new", element: <SellerProductFormPage /> },
  {
    path: "/seller/products/:productId/edit",
    element: <SellerProductFormPage />,
  },
  { path: "/seller/orders", element: <SellerOrdersPage /> },
  { path: "/seller/orders/:orderId", element: <SellerOrderDetailPage /> },
];
