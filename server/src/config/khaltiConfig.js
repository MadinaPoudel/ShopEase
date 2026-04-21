import dotenv from "dotenv";

dotenv.config();

const BASE_URL = process.env.KHALTI_BASE_URL || "https://dev.khalti.com/api/v2";

export const KHALTI_CONFIG = {
  BASE_URL,
  INITIATE_URL: process.env.KHALTI_INITIATE_URL || `${BASE_URL}/epayment/initiate/`,
  LOOKUP_URL: process.env.KHALTI_LOOKUP_URL || `${BASE_URL}/epayment/detail/`,
  SECRET_KEY: process.env.KHALTI_SECRET_KEY || "5498cd0bf8cc4fda85447ba62121b2ef",
  PUBLIC_KEY: process.env.KHALTI_PUBLIC_KEY || "587e8ef029f6424693a0124ab7525b34",
  WEBSITE_URL: process.env.WEBSITE_URL || "http://localhost:5173",
  TIMEOUT: Number(process.env.KHALTI_TIMEOUT) || 45000,
};
