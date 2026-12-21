import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().min(1).default("file:./dev.db"),
  CLIENT_URL: z.string().default("http://localhost:3000"),
  JWT_ACCESS_SECRET: z.string().min(16).default("airbnb-clone-dev-access-secret-key-2026"),
  JWT_REFRESH_SECRET: z.string().min(16).default("airbnb-clone-dev-refresh-secret-key-2026"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_DAYS: z.coerce.number().default(30),
  RAZORPAY_KEY_ID: z.string().optional().default(""),
  RAZORPAY_KEY_SECRET: z.string().optional().default(""),
  RAZORPAY_WEBHOOK_SECRET: z.string().default("local-dev-webhook-secret-key"),
});

export const env = envSchema.parse(process.env);
