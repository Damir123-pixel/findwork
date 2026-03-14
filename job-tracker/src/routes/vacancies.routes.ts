import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { authRequired, AuthedRequest } from "../middleware/auth";
import { syncOnce } from "../services/vacancySync";

export const vacanciesRoutes = Router();
vacanciesRoutes.use(authRequired);

// принудительно синк (ручная кнопка)
vacanciesRoutes.post("/sync", async (_req, res) => {
  await syncOnce();
  res.json({ ok: true });
});

vacanciesRoutes.get("/", async (_req, res) => {
  const list = await prisma.vacancy.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  res.json(list);
});

vacanciesRoutes.post("/saved-searches", async (req: AuthedRequest, res) => {
  const schema = z.object({
    provider: z.literal("remoteok"),
    query: z.string().min(1)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const created = await prisma.savedSearch.create({
    data: { userId: req.userId!, ...parsed.data }
  });

  res.status(201).json(created);
});

vacanciesRoutes.get("/saved-searches", async (req: AuthedRequest, res) => {
  const searches = await prisma.savedSearch.findMany({ where: { userId: req.userId! } });
  res.json(searches);
});
