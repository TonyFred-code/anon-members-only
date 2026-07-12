import { configDotenv } from "dotenv";

configDotenv(); // loads shared .env
configDotenv({
  path:
    process.env.NODE_ENV === "production"
      ? ".env.production"
      : ".env.development",
  override: true,
}); // loads environment specific .env
