# Shopping-Cart

A full-stack shopping cart: a React storefront plus a Node/Express/MongoDB API.

## Structure

```
Frontend/   React app (Create React App, Redux Toolkit, Tailwind)
Backend/    Express 5 + Mongoose API (same setup as streamify-backend)
```

`Backend/src`: a request goes route > controller > service.

| Folder | What goes there |
| --- | --- |
| `routes/` | URLs and their middlewares |
| `controllers/` | Read the request, call a service, send the response |
| `validators/` | Check and clean request bodies |
| `services/` | Business rules and database queries |
| `models/` | Mongoose schemas |
| `utils/` | Small helpers with no database access (money, parsing, slugs) |
| `assistant/` | The shopping assistant: prompt, tools, AI providers |

`Frontend/src`:

| Folder | What goes there |
| --- | --- |
| `pages/` | One file per page, named like `CartPage.jsx`. Small pieces used only by that page are at the top of its file. `routes.jsx` maps URLs to them and loads every page except Home on demand |
| `components/` | Pieces that are big or used in several places, grouped by feature (`Product/`, `Cart/`, `Seller/`...). Shared building blocks are in `ui/`, page shell and error screens in `Layout/` |
| `hooks/` | Shared state and data loading logic. `useFetch` loads data for every page |
| `services/` | API calls and browser storage |
| `redux/` | Store and slices |
| `config/` | Fixed settings: API address, sort options, price range |
| `utils/` | Small helper functions with no React in them |

## Run locally

### Backend

```bash
cd Backend
# create .env with: PORT, MONGODB_URI, CROSS_ORIGIN,
# ACCESS_TOKEN_SECRET, ACCESS_TOKEN_EXPIRY, REFRESH_TOKEN_SECRET, REFRESH_TOKEN_EXPIRY,
# CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET (for seller product images)
# GEMINI_API_KEY (for the shopping assistant, see below)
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
| GET | `/api/v1/products/suggestions` | `ids` (cart product ids, comma separated), `limit` (max 12). Products that go well with the cart, each with a `reason`. Rules are in `src/services/suggestion.service.js`, category pairs in `CATEGORY_PAIRS` (`src/constants.js`) |
| GET | `/api/v1/categories` | Category names with product counts |
| POST | `/api/v1/users/register` | `{ fullName, email, password }` (8+ chars). Creates the account and logs in |
| POST | `/api/v1/users/login` | `{ email, password }`. Sets `accessToken` + `refreshToken` cookies (httpOnly) and returns the user |
| POST | `/api/v1/users/refresh-token` | New tokens from the refresh token cookie |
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
| POST | `/api/v1/assistant/chat` | Needs login. Shopping assistant, see below. `{ messages: [{ role: "user" \| "assistant", text, products? }] }`, answer streamed as Server-Sent Events |
| POST | `/api/v1/seller/register` | Signed in. Body: `shopName`, `phone`, `line1`, `city`, `postalCode`, `country`. Makes the user a seller (they can still shop) |
| GET | `/api/v1/seller/dashboard` | Sellers only. Shop details, product count, `orders`, `toShip` (orders with items still to ship) and `sales` |
| GET | `/api/v1/seller/products` | Sellers only. Your products, newest first |
| POST | `/api/v1/seller/products` | Sellers only. Multipart form: `title`, `description`, `category`, `price`, `compareAtPrice` (optional), `stock`, `image` (JPG/PNG/WebP, max 2 MB). Image goes to Cloudinary |
| PATCH | `/api/v1/seller/products/:productId` | Sellers only, own products. Same fields, `image` optional |
| DELETE | `/api/v1/seller/products/:productId` | Sellers only, own products. Hides it from the shop (kept for past orders) |
| GET | `/api/v1/seller/orders` | Sellers only. Orders with your products, newest first, showing only your items, your subtotal and the shipping address. `status` (`placed`, `shipped`, `delivered`) keeps orders that have items in that status |
| GET | `/api/v1/seller/orders/:orderId` | Sellers only. One order that has your products |
| PATCH | `/api/v1/seller/orders/:orderId` | Sellers only. `{ status: "shipped" \| "delivered", productId? }`. Moves your items one step (placed > shipped > delivered); skipping a step or going back is refused. With `productId`, only that item. The order's own status follows its items (the least far along) |

Logged-in routes need the `accessToken` cookie, which login sets.

### Shopping assistant

Signed-in buyers get an "Ask the assistant" button at the bottom right of the shop pages. It can find products from a description, answer questions about them, compare them, show the cart, offer to add an item (the buyer presses **Add to cart** to confirm) and tell the buyer where their orders are. It can't check out, pay, cancel or refund, and it never sees other users' data: every lookup runs as the signed-in buyer. The chat is kept in the browser for this visit only.

It uses Google Gemini. Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey) and add it to `Backend/.env` (on Vercel: Project Settings > Environment Variables). Never commit the key.

| Env var | Needed | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Without it the assistant answers "isn't set up yet" and the rest of the app works as before |
| `GEMINI_MODEL` | No | Best left unset. Default `gemini-3.5-flash-lite`, the quickest one. If it's busy (503), out of free quota (429) or not found, the assistant moves on to `gemini-3.1-flash-lite`, `gemini-3.6-flash`, then `gemini-flash-latest`, and skips the failed one for a while. The full Flash models have a much smaller free daily quota than Flash-Lite |
| `ASSISTANT_PROVIDER` | No | Default `gemini`. To use another AI provider, add a folder next to `Backend/src/assistant/providers/gemini/` with the same `streamTurn` function and list it in `providers/index.js` |

Limits are in `Backend/src/assistant/config.js`: at most 5 rounds of lookups per question, 8 questions a minute and 150 a day per buyer, one answer at a time (a new question stops the answer before it). The per-buyer limits are counted in memory, so on Vercel each running instance counts separately. The free Gemini tier has its own, lower per-minute limit; when it's hit the assistant says it's busy and to try again in a minute. Other Gemini errors show their status code in the chat, and the full reason is in the server logs (on Vercel: the backend project's Logs tab, search for "Gemini request failed"). To see where the time goes, search the same logs for "Assistant timing": it lists the Gemini calls, the time spent on them and on lookups, and when the first words came.

Code: `Backend/src/assistant/` (tools, prompt, provider), `Frontend/src/components/Assistant/`.

Tests: `cd Backend && npm test`

### Frontend

```bash
cd Frontend
npm install
npm start
```

The app runs at http://localhost:3000 and calls the backend at `http://localhost:8000/api/v1` by default.
To point it somewhere else, create `Frontend/.env` with:

```
REACT_APP_API_URL=http://localhost:5000/api/v1
```

This is only for your own computer. On Vercel the app calls `/api/v1` on its own address, and `Frontend/vercel.json` passes
that on to the backend. That keeps the login cookies on the shop's own site. If the backend's URL changes, update it there.

If the backend can't be reached or returns a server error, the frontend falls back to https://fakestoreapi.com
automatically (see `Frontend/src/services/fakeStoreFallback.js`).

### Product images (Cloudinary)

Sellers' product images are uploaded to [Cloudinary](https://cloudinary.com) (free plan is enough).
Sign up, open the Cloudinary dashboard, and copy **Cloud name**, **API key** and **API secret** into `Backend/.env`
(and the backend project's Environment Variables on Vercel):

```
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Without them, adding a product shows "Image upload isn't set up yet". `npm run seed` only replaces the store's own
products; products added by sellers are kept.

## Deploy (Vercel)

Two Vercel projects from this one repo:

| Project | Root Directory | Environment variables |
| --- | --- | --- |
| Frontend | `Frontend` | None. The backend's URL is in `Frontend/vercel.json` |
| Backend | `Backend` | `MONGODB_URI`, `CROSS_ORIGIN=https://<frontend-project>.vercel.app`, `NODE_ENV=production`, `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_EXPIRY`, `REFRESH_TOKEN_SECRET`, `REFRESH_TOKEN_EXPIRY`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |

`CROSS_ORIGIN` is the frontend's URL (comma separated if there are several). Don't use `*` in production: any website could
then read the API, and because sign-in cookies are ignored for unlisted sites, signed-in actions like adding to the cart
would stop working. Vercel preview links aren't listed, so those actions don't work there either.

The backend runs as a single Vercel Function (`src/app.js` default export) and connects to MongoDB on the first request.
In MongoDB Atlas, Network Access must allow `0.0.0.0/0`, because Vercel doesn't use fixed IPs.
