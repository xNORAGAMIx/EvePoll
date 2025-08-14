import mongoose from "mongoose";

const DB =
  process.env.NODE_ENV === "production"
    ? process.env.MONGODB_URL
    : "mongodb://localhost:27018/intevuePoll";

export const connectToDatabase = () => {
  try {
    mongoose.connect(DB);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Database connection error:", error);
  }
};