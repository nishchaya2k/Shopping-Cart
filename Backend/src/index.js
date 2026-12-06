import dotenv from "dotenv";
import connectDB from "./db/index.js";
import { app } from "./app.js";

dotenv.config({
  path: "./.env",
});

const PORT = process.env.PORT || 8000;

// Local / long-running server: connect first, then listen.
// (On Vercel, app.js is used directly and connects on the first request.)
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(` Server is running at port : ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("MongoDB connection failed !!!", err);
    process.exit(1);
  });

export default app;
