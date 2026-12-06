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
# create .env with: PORT, MONGODB_URI, CROSS_ORIGIN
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
| GET | `/api/v1/products` | `category` (comma separated), `minPrice`, `maxPrice`, `q`, `sort` (`featured`, `price-asc`, `price-desc`, `rating-desc`, `name-asc`), `page`, `limit` (max 100) |
| GET | `/api/v1/products/:productId` | Single product |
| GET | `/api/v1/products/:productId/related` | Same category, `limit` (max 20) |
| GET | `/api/v1/categories` | Category names with product counts |

### Frontend

```bash
cd Frontend
npm install
npm start
```

The app runs at http://localhost:3000.
