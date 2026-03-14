import { Router } from "express";
import { prisma } from "../db";

export const publicRoutes = Router();

/**
 * GET /public/vacancies?q=&tag=&company=&page=&limit=
 */
publicRoutes.get("/vacancies", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  const tag = String(req.query.tag ?? "").trim();
  const company = String(req.query.company ?? "").trim();

  const page = Math.max(1, Number(req.query.page ?? 1));
  const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 20)));
  const skip = (page - 1) * limit;

  const where: any = {};

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { company: { contains: q } }
    ];
  }
  if (company) where.company = { contains: company };

  const [total, items] = await Promise.all([
    prisma.vacancy.count({ where }),
    prisma.vacancy.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      select: {
        id: true,
        title: true,
        company: true,
        location: true,
        salaryText: true,
        tags: true,
        createdAt: true,
        url: true,
        source: true
      }
    })
  ]);

  // SQLite + Json tags -> фильтр по тегу делаем в коде (MVP)
  const filtered = tag
    ? items.filter(v => Array.isArray(v.tags) && v.tags.includes(tag))
    : items;

  res.json({
    page,
    limit,
    total,
    items: filtered.map(v => ({
      ...v,
      sourceName: v.source === "remoteok" ? "Remote OK" : v.source,
      sourceUrl: v.url
    }))
  });
});

/**
 * GET /public/vacancies/:id
 */
publicRoutes.get("/vacancies/:id", async (req, res) => {
  const id = String(req.params.id);

  const v = await prisma.vacancy.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      company: true,
      location: true,
      salaryText: true,
      tags: true,
      createdAt: true,
      url: true,
      source: true,
      raw: true
    }
  });

  if (!v) return res.status(404).json({ error: "Not found" });

  res.json({
    ...v,
    sourceName: v.source === "remoteok" ? "Remote OK" : v.source,
    sourceUrl: v.url
  });
});
