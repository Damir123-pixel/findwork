import "./globals.css";
import Header from "../components/Header";

export const metadata = {
  title: "JobFind — поиск вакансий",
  description: "Каталог вакансий с поиском и фильтрами",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
  <Header />
  <div className="mx-auto max-w-6xl px-4">
    {children}
  </div>
  <footer className="mt-10 border-t bg-white/70 backdrop-blur">
    <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-slate-500">
      © {new Date().getFullYear()} JobFind — показываем источник и ссылку на оригинал.
    </div>
  </footer>
</body>

    </html>
  );
}
