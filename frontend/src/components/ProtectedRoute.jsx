import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useLang } from "../context/LanguageContext.jsx";

export default function ProtectedRoute({ admin = false, children }) {
  const { user, loading } = useAuth();
  const { t } = useLang();
  const loc = useLocation();
  if (loading) return <p className="container-x py-24 text-center text-ink/70">{t("common.loading")}</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (admin && user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}
