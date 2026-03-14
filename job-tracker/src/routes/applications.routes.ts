import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { authRequired, AuthedRequest } from "../middleware/auth";
import { ApplicationStage } from "@prisma/client";

export const applicationsRoutes = Router();
applicationsRoutes.use(authRequired);

const CreateSchema = z.object({
  title: z.string().min(1),
  company: z.string().min(1),
  url: z.string().url().optional(),
  salaryText: z.string().optional(),
  skills: z.array(z.string()).default([]),
  notes: z.string().optional(),
  stage: z.nativeEnum(ApplicationStage).optional()
});

applicationsRoutes.get("/", async (req: AuthedRequest, res) => {
  const items = await prisma.application.findMany({
    where: { userId: req.userId! },
    orderBy: { updatedAt: "desc" }
  });
  res.json(items);
});

applicationsRoutes.post("/", async (req: AuthedRequest, res) => {
  const parsed = CreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const created = await prisma.application.create({
    data: {
      userId: req.userId!,
      title: parsed.data.title,
      company: parsed.data.company,
      url: parsed.data.url,
      salaryText: parsed.data.salaryText,
      notes: parsed.data.notes,
      stage: parsed.data.stage ?? ApplicationStage.SAVED,
      skills: parsed.data.skills // Json в SQLite
    }
  });

  res.status(201).json(created);
});
applicationsRoutes.post("/from-vacancy/:vacancyId", async (req: AuthedRequest, res) => {
  const vacancyId = String(req.params.vacancyId);

  const v = await prisma.vacancy.findUnique({ where: { id: vacancyId } });
  if (!v) return res.status(404).json({ error: "Vacancy not found" });

  const created = await prisma.application.create({
    data: {
      userId: req.userId!,
      title: v.title,
      company: v.company,
      url: v.url,
      salaryText: v.salaryText ?? undefined,
      skills: (v.tags ?? []) as any, // tags -> skills как старт
      stage: ApplicationStage.SAVED
    }
  });

  res.status(201).json(created);
});

// Kanban drag&drop: быстро меняю stage
applicationsRoutes.patch("/:id/stage", async (req: AuthedRequest, res) => {
  const schema = z.object({ stage: z.nativeEnum(ApplicationStage) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const id = String(req.params.id);

  const existing = await prisma.application.findUnique({ where: { id } });
  if (!existing || existing.userId !== req.userId) return res.status(404).json({ error: "Not found" });

  const updated = await prisma.application.update({
    where: { id },
    data: { stage: parsed.data.stage }
  });

  res.json(updated);
});

