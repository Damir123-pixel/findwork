import { Router } from "express";
import { prisma } from "../db";
import { authRequired, AuthedRequest } from "../middleware/auth";
import { Parser } from "json2csv";
import PDFDocument from "pdfkit";

export const exportRoutes = Router();
exportRoutes.use(authRequired);

// CSV: /export/applications.csv
exportRoutes.get("/applications.csv", async (req: AuthedRequest, res) => {
  const userId = req.userId!;

  const apps = await prisma.application.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
  });

  const rows = apps.map((a) => ({
    id: a.id,
    stage: a.stage,
    title: a.title,
    company: a.company,
    url: a.url ?? "",
    salaryText: a.salaryText ?? "",
    notes: a.notes ?? "",
    skills: JSON.stringify(a.skills ?? []),
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
  }));

  const parser = new Parser({
    fields: ["id", "stage", "title", "company", "url", "salaryText", "notes", "skills", "createdAt", "updatedAt"],
  });

  const csv = parser.parse(rows);

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="applications.csv"');
  res.send(csv);
});

// PDF: /export/applications.pdf
exportRoutes.get("/applications.pdf", async (req: AuthedRequest, res) => {
  const userId = req.userId!;

  const apps = await prisma.application.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", 'attachment; filename="applications.pdf"');

  const doc = new PDFDocument({ margin: 40 });
  doc.pipe(res);

  doc.fontSize(18).text("Job Tracker — Applications", { align: "left" });
  doc.moveDown();

  apps.forEach((a, idx) => {
    doc.fontSize(12).text(`${idx + 1}. ${a.title} — ${a.company}`);
    doc.fontSize(10).fillColor("gray").text(`Stage: ${a.stage} | Updated: ${a.updatedAt.toISOString()}`);
    doc.fillColor("black");
    if (a.url) doc.text(`URL: ${a.url}`);
    if (a.salaryText) doc.text(`Salary: ${a.salaryText}`);
    doc.text(`Skills: ${JSON.stringify(a.skills ?? [])}`);
    if (a.notes) doc.text(`Notes: ${a.notes}`);
    doc.moveDown();
  });

  doc.end();
});
