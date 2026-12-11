import { AlertCircle, Loader2 } from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";

export function CardSkeletons({ n = 6 }) {
  return (
    <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-2xl border border-forest/10 bg-white p-6">
          <div className="flex items-center gap-3"><div className="h-11 w-11 rounded-xl bg-forest/10" /><div className="h-4 w-24 rounded bg-forest/10" /></div>
          <div className="mt-4 h-5 w-3/4 rounded bg-forest/10" />
          <div className="mt-3 h-3 w-full rounded bg-forest/10" /><div className="mt-2 h-3 w-5/6 rounded bg-forest/10" />
          <div className="mt-6 h-10 w-full rounded-full bg-forest/10" />
        </div>
      ))}
    </div>
  );
}

// Shows a loading state (skeleton cards when `cards` is set), or an error with a retry button, otherwise the children.
export default function Status({ loading, error, onRetry, cards, children }) {
  const { t } = useLang();
  if (loading) return cards ? <CardSkeletons /> : <p className="flex items-center justify-center gap-2 py-16 text-ink/70" role="status"><Loader2 className="animate-spin" size={20} /> {t("common.loading")}</p>;
  if (error) return (
    <div className="my-8 grid place-items-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center" role="alert">
      <AlertCircle className="text-red-600" size={32} />
      <p className="mt-2 text-red-800">{error}</p>
      {onRetry && <button onClick={onRetry} className="btn-primary mt-4 !py-2">{t("common.retry")}</button>}
    </div>
  );
  return children;
}
