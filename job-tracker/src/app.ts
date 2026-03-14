import express from "express";
import cors from "cors";
import "dotenv/config";
import { statsRoutes } from "./routes/stats.routes";
import { exportRoutes } from "./routes/export.routes";
import { publicRoutes } from "./routes/public.routes";



import { apiRateLimit } from "./middleware/rateLimit";
import { authRoutes } from "./routes/auth.routes";
import { applicationsRoutes } from "./routes/applications.routes";
import { vacanciesRoutes } from "./routes/vacancies.routes";

export function createApp() {
  const app = express();
  app.use("/stats", statsRoutes);
  app.use("/export", exportRoutes);
  app.use("/public", publicRoutes);

  app.use(cors());
  app.use(express.json({ limit: "1mb" }));
  app.use(apiRateLimit);

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use("/auth", authRoutes);
  app.use("/applications", applicationsRoutes);
  app.use("/vacancies", vacanciesRoutes);

  return app;
}
