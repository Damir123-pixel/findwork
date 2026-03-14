import Link from "next/link";
import { MOCK } from "../../lib/mock"; // пока mock
import FavoritesClient from "./FavoritesClient";



export default function FavoritesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Избранное</h1>
          <p className="mt-1 text-sm text-gray-600">Я сохраняю вакансии на этом устройстве.</p>
        </div>
        <Link href="/vacancies" className="text-sm font-semibold text-blue-700 hover:underline">
          ← К вакансиям
        </Link>
      </div>

      <FavoritesClient all={MOCK} />
    </main>
  );
}
