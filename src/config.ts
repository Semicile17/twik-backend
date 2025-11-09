import dotenv from "dotenv";
dotenv.config();

export const config = {
  PORT: process.env.PORT || 6000,
  JWT_SECRET: process.env.JWT_SECRET || "twiksecretkey",

  // Gemini
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  AI_BOT_ID: process.env.AI_BOT_ID || "b1a8d1f0-2e7b-4b0c-9f47-98c9c3b46c22",

  // Database (PostgreSQL)
  DB: {
    user: process.env.DB_USER || "",
    password: process.env.DB_PASSWORD || "",
    host: process.env.DB_HOST || "",
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || "",
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
  },
};
