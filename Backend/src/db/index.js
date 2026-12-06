import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

// Reused across requests. On Vercel the same function instance serves many
// requests, so we connect once and share the connection instead of opening
// a new one per request.
let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(`${process.env.MONGODB_URI}/${DB_NAME}`, {
        serverSelectionTimeoutMS: 8000,
      })
      .then((connectionInstance) => {
        console.log(
          `\n MongoDB connected !! DB HOST: ${connectionInstance.connection.host}`
        );
        return connectionInstance.connection;
      })
      .catch((error) => {
        connectionPromise = null; // let the next request try again
        console.log("MongoDB connection failed", error);
        throw error;
      });
  }

  return connectionPromise;
};

export default connectDB;
