import { prisma } from "../db";
import { fetchRemotiveJobs } from "../sources/remotive";

const QUERIES = ["frontend", "react", "next", "node", "javascript", "iot"];

export async function syncRemotiveOnce() {
  let upserts = 0;

  for (const q of QUERIES) {
    const jobs = await fetchRemotiveJobs(q);

    for (const j of jobs) {
      const externalId = String(j.id);
      const title = j.title || "Untitled";
      const company = j.company_name || "Unknown";
      const location = j.candidate_required_location ?? "Remote";
      const createdAt = j.publication_date ? new Date(j.publication_date) : new Date();

      const tags = Array.from(new Set(["remotive", "remote", q, ...(j.tags ?? [])]));

      await prisma.vacancy.upsert({
        where: { source_externalId: { source: "remotive", externalId } },
        update: {
          title,
          company,
          location,
          salaryText: null,
          tags,
          url: j.url,
          raw: j as any,
        },
        create: {
          title,
          company,
          location,
          salaryText: null,
          tags,
          url: j.url,
          source: "remotive",
          externalId,
          createdAt,
          raw: j as any,
        },
      });

      upserts++;
    }
  }

  console.log(`[remotiveSync] upserts=${upserts}`);
  return { upserts };
}
