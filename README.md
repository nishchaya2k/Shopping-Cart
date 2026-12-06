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

Check it is up: http://localhost:8000/api/v1/healthcheck

### Frontend

```bash
cd Frontend
npm install
npm start
```

The app runs at http://localhost:3000.
