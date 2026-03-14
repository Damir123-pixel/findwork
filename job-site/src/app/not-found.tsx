import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16">
      <div className="rounded-2xl border bg-white p-10 text-center">
        <div className="text-2xl font-extrabold">Страница не найдена</div>
        <p className="mt-2 text-gray-600">Такой вакансии нет или ссылка устарела.</p>
        <div className="mt-6">
          <Link className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700" href="/vacancies">
            Вернуться к вакансиям
          </Link>
        </div>
      </div>
    </main>
  );
}
