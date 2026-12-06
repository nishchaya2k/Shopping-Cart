import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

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

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

//routes import
import healthcheckRouter from "./routes/healthcheck.routes.js";
import productRouter from "./routes/product.routes.js";
import categoryRouter from "./routes/category.routes.js";

//routes declaration
app.use("/api/v1/healthcheck", healthcheckRouter);
app.use("/api/v1/products", productRouter);
app.use("/api/v1/categories", categoryRouter);

//http://localhost:8000/api/v1/products

// 404 + error handlers must be registered after all routes
app.use(notFound);
app.use(errorHandler);

export { app };
