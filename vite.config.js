import { validateOrderWebhook } from "./src/lib/order-endpoint.js";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { newsPrerenderPlugin } from "./scripts/prerender-news.mjs";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const url = env.VITE_ORDER_API_URL || "";
  const key = env.VITE_TURNSTILE_SITEKEY || "";
  if (Boolean(url) !== Boolean(key)) throw new Error("Configure public order API URL and Turnstile sitekey together");
  if (url && url !== "https://api.dvision.com.ua/order") throw new Error("Unexpected public order API URL");
  validateOrderWebhook(env.VITE_ORDER_WEBHOOK_URL || "", Boolean(url));
  return { plugins: [react(), newsPrerenderPlugin()] };
});
