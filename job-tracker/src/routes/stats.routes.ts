import { Router } from "express";
import { prisma } from "../db";
import { authRequired, AuthedRequest } from "../middleware/auth";
import { ApplicationStage } from "@prisma/client";

export const statsRoutes = Router();
statsRoutes.use(authRequired);

statsRoutes.get("/conversion", async (req: AuthedRequest, res) => {
  const userId = req.userId!;

  const total = await prisma.application.count({ where: { userId } });

  const byStage = await prisma.application.groupBy({
    by: ["stage"],
    where: { userId },
    _count: { stage: true }
  });

  const stages: Record<string, number> = {};
  for (const s of Object.values(ApplicationStage)) stages[s] = 0;
  for (const row of byStage) stages[row.stage] = row._count.stage;

  res.json({
    total,
    stages,
    interviewRate: total ? stages.INTERVIEW / total : 0,
    offerRate: total ? stages.OFFER / total : 0
  });
});
