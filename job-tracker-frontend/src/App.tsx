import { Navigate, Route, Routes, Link } from "react-router-dom";
import { useAuth } from "./lib/auth";
import LoginPage from "./pages/LoginPage";
import KanbanPage from "./pages/KanbanPage";
import VacanciesPage from "./pages/VacanciesPage";

function TopBar() {
  const { token, logout } = useAuth();
  return (
    <div style={{ display: "flex", gap: 12, padding: 12, borderBottom: "1px solid #eee", alignItems: "center" }}>
      <strong>Job Tracker</strong>
      <Link to="/kanban">Kanban</Link>
      <Link to="/vacancies">Vacancies</Link>
      <div style={{ marginLeft: "auto" }}>
        {token ? <button onClick={logout}>Logout</button> : <Link to="/login">Login</Link>}
      </div>
    </div>
  );
}

function Private({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <>
      <TopBar />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/kanban" element={<Private><KanbanPage /></Private>} />
        <Route path="/vacancies" element={<Private><VacanciesPage /></Private>} />
        <Route path="*" element={<Navigate to="/kanban" replace />} />
      </Routes>
    </>
  );
}
