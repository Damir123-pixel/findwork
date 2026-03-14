import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="rounded-2xl border bg-white p-8">
        <h1 className="text-3xl font-extrabold">Найди работу быстрее — вакансии в одном месте</h1>
        <p className="mt-3 text-gray-600">Поиск, фильтры, список вакансий. Отклик — на сайте источника.</p>
        <div className="mt-6 flex gap-3">
          <Link className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700" href="/vacancies">
            Смотреть вакансии
          </Link>
          <Link className="rounded-lg border px-5 py-3 text-sm font-semibold hover:bg-gray-50" href="/vacancies?q=node">
            Пример: node
          </Link>
        </div>
      </div>
    </main>
  );
}
