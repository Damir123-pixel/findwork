export type RemotiveJob = {
  id: number;
  title: string;
  company_name: string;
  candidate_required_location?: string;
  url: string;
  publication_date: string;
  category?: string;
  tags?: string[];
};

export async function fetchRemotiveJobs(q?: string) {
  const base = process.env.REMOTIVE_BASE || "https://remotive.com/api/remote-jobs";
  const url = q ? `${base}?search=${encodeURIComponent(q)}` : base;

  const res = await fetch(url, { headers: { "User-Agent": "jobfind-demo" } });
  if (!res.ok) throw new Error(`Remotive API failed: ${res.status}`);

  const data: any = await res.json();
  return (data.jobs ?? []) as RemotiveJob[];
}
