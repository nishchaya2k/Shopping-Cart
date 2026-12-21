import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";
import connectDB from "./db/index.js";
import { ApiError } from "./utils/ApiError.js";

const app = express();

// CROSS_ORIGIN can be "*" (allow any origin) or a comma-separated list of URLs.
// Browsers reject a literal "*" when credentials (cookies) are sent, so for "*"
// we reflect the request's origin instead.
const crossOrigin = process.env.CROSS_ORIGIN || "*";

app.use(
  cors({
    origin:
      crossOrigin === "*"
        ? true
        : crossOrigin.split(",").map((url) => url.trim()),
    credentials: true,
  })
);

// The assistant gets the chat history with each question, so it can send a
// bit more. (Once parsed here, the general parser below skips the body.)
app.use("/api/v1/assistant", express.json({ limit: "64kb" }));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

//routes import
import healthcheckRouter from "./routes/healthcheck.routes.js";
import productRouter from "./routes/product.routes.js";
import categoryRouter from "./routes/category.routes.js";
import userRouter from "./routes/user.routes.js";
import cartRouter from "./routes/cart.routes.js";
import orderRouter from "./routes/order.routes.js";
import sellerRouter from "./routes/seller.routes.js";
import assistantRouter from "./routes/assistant.routes.js";

//routes declaration
app.use("/api/v1/healthcheck", healthcheckRouter);

// Every route below needs MongoDB. connectDB() reuses an open connection,
// so this only does real work on the first request (or after a drop).
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch {
    next(new ApiError(503, "Database is unavailable, please try again"));
  }
});

app.use("/api/v1/products", productRouter);
app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/cart", cartRouter);
app.use("/api/v1/orders", orderRouter);
app.use("/api/v1/seller", sellerRouter);
app.use("/api/v1/assistant", assistantRouter);

//http://localhost:8000/api/v1/products

// 404 + error handlers must be registered after all routes
app.use(notFound);
app.use(errorHandler);

export { app };

// Vercel runs the default export as a serverless function
export default app;
