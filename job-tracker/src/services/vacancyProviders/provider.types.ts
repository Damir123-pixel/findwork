export type ProviderVacancy = {
  externalId: string;
  url: string;
  title: string;
  company: string;
  location?: string;
  salaryText?: string;
  tags: string[];
  raw: unknown;
};

export interface VacancyProvider {
  name: string;
  search(query: string): Promise<ProviderVacancy[]>;
}
