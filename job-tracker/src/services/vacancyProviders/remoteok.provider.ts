import type { VacancyProvider, ProviderVacancy } from "./provider.types";

export const RemoteOkProvider: VacancyProvider = {
  name: "remoteok",
  async search(query: string): Promise<ProviderVacancy[]> {
    const res = await fetch("https://remoteok.com/api");
    if (!res.ok) throw new Error(`RemoteOK error: ${res.status}`);

    const data = (await res.json()) as any[];
    const items = data.filter((x) => x && x.id && x.position);

    const q = query.trim().toLowerCase();
    const filtered = q
      ? items.filter((x) =>
          String(x.position).toLowerCase().includes(q) ||
          String(x.company).toLowerCase().includes(q) ||
          (Array.isArray(x.tags) && x.tags.join(" ").toLowerCase().includes(q))
        )
      : items;

    return filtered.slice(0, 50).map((x) => {
      const rawUrl = String(x.url ?? x.apply_url ?? "");
      const url = rawUrl.startsWith("http") ? rawUrl : `https://remoteok.com${rawUrl}`;

      return {
        externalId: String(x.id),
        url,
        title: String(x.position),
        company: String(x.company),
        location: x.location ? String(x.location) : "Remote",
        salaryText: x.salary ? String(x.salary) : undefined,
        tags: Array.isArray(x.tags) ? x.tags.map(String) : [],
        raw: x
      };
    });
  }
};
