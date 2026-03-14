export type VacancyListItem = {
  id: string;
  title: string;
  company: string;
  location?: string | null;

  salaryText?: string | null;
  // для сортировки по зарплате (в демо мы можем вычислять)
  salaryMin?: number | null;
  salaryMax?: number | null;

  tags?: unknown;
  createdAt: string;

  url: string;
  source?: string;
  sourceName?: string;
  sourceUrl?: string;

  // краткое описание (для карточки/деталки)
  snippet?: string | null;
};

export type VacancyListResponse = {
  page: number;
  limit: number;
  total: number;
  items: VacancyListItem[];
};

export type VacancyDetail = VacancyListItem & {
  description?: string | null;
  raw?: unknown;
};
