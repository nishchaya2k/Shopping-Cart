# Shopping-Cart

A full-stack shopping cart: a React storefront plus a Node/Express/MongoDB API.

## Structure

```
Frontend/   React app (Create React App, Redux Toolkit, Tailwind)
Backend/    Express 5 + Mongoose API (same setup as streamify-backend)
```

## Run locally

### Backend

```bash
cd Backend
# create .env with: PORT, MONGODB_URI, CROSS_ORIGIN,
# ACCESS_TOKEN_SECRET, ACCESS_TOKEN_EXPIRY, REFRESH_TOKEN_SECRET, REFRESH_TOKEN_EXPIRY
npm install
npm run dev
```

Load the products (deletes existing products first, then downloads from fakestoreapi.com the first time and saves `src/seed/products.json`):

```bash
npm run seed
```

Check it is up: http://localhost:8000/api/v1/healthcheck

### API

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/v1/products` | `category` (comma separated), `ids` (comma separated), `minPrice`, `maxPrice`, `q`, `sort` (`featured`, `price-asc`, `price-desc`, `rating-desc`, `name-asc`), `page`, `limit` (max 100) |
| GET | `/api/v1/products/:productId` | Single product |
| GET | `/api/v1/products/:productId/related` | Same category, `limit` (max 20) |
| GET | `/api/v1/products/suggestions` | `ids` (cart product ids, comma separated), `limit` (max 12). Products that go well with the cart, each with a `reason`. Rules are in `src/utils/suggestions.js`, category pairs in `CATEGORY_PAIRS` (`src/constants.js`) |
| GET | `/api/v1/categories` | Category names with product counts |
| POST | `/api/v1/users/register` | `{ fullName, email, password }` (8+ chars). Creates the account and logs in |
| POST | `/api/v1/users/login` | `{ email, password }`. Sets `accessToken` + `refreshToken` cookies and returns them too |
| POST | `/api/v1/users/refresh-token` | New tokens from the refresh token cookie (or `body.refreshToken`) |
| POST | `/api/v1/users/logout` | Needs login. Clears cookies and the stored refresh token |
| GET | `/api/v1/users/me` | Needs login. The current user |
| GET | `/api/v1/cart` | Needs login. Cart items with product details + `totals` (subtotal, shipping, tax, total) |
| POST | `/api/v1/cart/items` | Needs login. `{ productId, quantity = 1 }` adds to the cart |
| PATCH | `/api/v1/cart/items/:productId` | Needs login. `{ quantity }` sets it (0 removes) |
| DELETE | `/api/v1/cart/items/:productId` | Needs login. Removes one item |
| DELETE | `/api/v1/cart` | Needs login. Empties the cart |
| POST | `/api/v1/cart/merge` | Needs login. `{ items: [{ productId, quantity }] }` moves a guest cart in after sign in |
| POST | `/api/v1/orders` | Needs login. Checkout: `{ shippingAddress: { fullName, line1, city, postalCode, country, phone? } }`. Turns the saved cart into an order, takes items out of stock, empties the cart. Pay on delivery |
| GET | `/api/v1/orders` | Needs login. Your orders, newest first |
| GET | `/api/v1/orders/:orderId` | Needs login. One of your orders |
| POST | `/api/v1/seller/register` | Signed in. Body: `shopName`, `phone`, `line1`, `city`, `postalCode`, `country`. Makes the user a seller (they can still shop) |
| GET | `/api/v1/seller/dashboard` | Sellers only. Shop details and counts (empty until later phases) |

Logged-in routes accept the `accessToken` cookie or an `Authorization: Bearer <token>` header.

### Frontend

```bash
cd Frontend
npm install
npm start
```

The app runs at http://localhost:3000 and calls the backend at `http://localhost:8000/api/v1` by default.
To point it somewhere else, create `Frontend/.env` with:

```
REACT_APP_API_URL=https://your-backend-url/api/v1
```

(On Vercel, add `REACT_APP_API_URL` under Project Settings > Environment Variables.)

If the backend can't be reached or returns a server error, the frontend falls back to https://fakestoreapi.com
automatically (see `Frontend/src/utils/fakeStoreFallback.js`). A production build without `REACT_APP_API_URL`
uses the fake store directly.

## Deploy (Vercel)

Two Vercel projects from this one repo:

| Project | Root Directory | Environment variables |
| --- | --- | --- |
| Frontend | `Frontend` | `REACT_APP_API_URL=https://<backend-project>.vercel.app/api/v1` |
| Backend | `Backend` | `MONGODB_URI`, `CROSS_ORIGIN=https://<frontend-project>.vercel.app`, `NODE_ENV=production`, `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_EXPIRY`, `REFRESH_TOKEN_SECRET`, `REFRESH_TOKEN_EXPIRY` |

The backend runs as a single Vercel Function (`src/app.js` default export) and connects to MongoDB on the first request.
In MongoDB Atlas, Network Access must allow `0.0.0.0/0`, because Vercel doesn't use fixed IPs.
