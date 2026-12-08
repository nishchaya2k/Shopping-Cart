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

Load the products. This deletes every existing product and inserts the 126 fashion products from `src/seed/products.json`:

```bash
npm run seed
```

The catalog lives in `src/seed/catalog.js` (40 styles, each in a few colours). To change it, edit that file and run
`npm run build-catalog`. That rewrites `src/seed/products.json` and the colour-matched drawings in
`Frontend/public/products/` (shapes are in `src/seed/shapes.js`). Then run `npm run seed` again.

#### Real product photos

Products show a drawing until they have a real photo. To download real photos (no account needed):

1. Run `npm run fetch-images`. It searches one photo per product (for example "red Pique Polo Shirt") on
   [Openverse](https://openverse.org), which has free Creative Commons photos and needs no key.
   It saves the photos to `Frontend/public/photos/`, writes the photographer, licence and link to
   `src/seed/photoCredits.json`, and rebuilds `products.json`. It takes about 15 minutes because it goes slowly
   to stay under the free limit. It saves after every photo, so if it stops (for example "still rate limiting"),
   wait a while and run it again: it carries on where it left off. Products with no match keep their drawing.
2. Look through the photos in `Frontend/public/photos/`. For a bad one, add `"rejected": true` to its entry in
   `photoCredits.json` and run `npm run fetch-images` again. It picks a different photo.
3. Commit the photos, `photoCredits.json` and `products.json`, run `npm run seed`, and redeploy the frontend.

Optional: if you have a [Pixabay](https://pixabay.com/api/docs/) key, add `PIXABAY_API_KEY=your_key` to `Backend/.env`
and the script uses Pixabay instead (faster, fashion-focused photos).

Each photo's credit (photographer and licence) is shown on its product page, as Creative Commons licences require.
Credits are in `photoCredits.json`.

Check it is up: http://localhost:8000/api/v1/healthcheck

### API

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/v1/products` | `category` (comma separated), `gender` (`men`, `women`, `unisex`), `ids` (comma separated), `minPrice`, `maxPrice`, `q` (searches title, description, category, brand, colour, material, tags, occasions), `sort` (`featured`, `price-asc`, `price-desc`, `rating-desc`, `name-asc`), `page`, `limit` (max 100) |
| GET | `/api/v1/products/:productId` | Single product |
| GET | `/api/v1/products/:productId/related` | Same category, `limit` (max 20) |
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
