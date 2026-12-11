import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SearchX, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";
import { states, groupKeys } from "../data/schemes.js";
import { useApi } from "../lib/useApi.js";
import { qs } from "../services/api.js";
import { useCategories, useCatName } from "../lib/categories.js";
import Status from "../components/Status.jsx";
import SchemeCard from "../components/SchemeCard.jsx";

const PAGE_SIZE = 6;

function Select({ label, value, onChange, children }) {
  return (
    <label className="block text-sm font-semibold text-forest">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-forest/20 bg-white px-3 py-2.5 font-normal text-ink">
        {children}
      </select>
    </label>
  );
}

export default function Explore() {
  const { t, lang } = useLang();
  const [sp, setSp] = useSearchParams();
  useEffect(() => { document.title = `${t("explore.title")} | Jagriti`; }, [lang]);

  const f = {
    q: sp.get("q") || "", category: sp.get("category") || "", state: sp.get("state") || "",
    group: sp.get("group") || "", elig: sp.get("elig") || "", sort: sp.get("sort") || "name",
    page: Math.max(1, parseInt(sp.get("page")) || 1),
  };
  const set = (k, v) => {
    const n = new URLSearchParams(sp);
    v ? n.set(k, v) : n.delete(k);
    if (k !== "page") n.delete("page");
    setSp(n, { replace: true });
  };
  const hasFilters = ["q", "category", "state", "group", "elig"].some((k) => f[k]) || f.sort !== "name";

  const cats = useCategories();
  const catName = useCatName();
  const [qInput, setQInput] = useState(f.q);
  useEffect(() => { setQInput(f.q); }, [f.q]);
  useEffect(() => {  // wait until the person stops typing before asking the server
    const id = setTimeout(() => { if (qInput !== f.q) set("q", qInput); }, 300);
    return () => clearTimeout(id);
  }, [qInput]);

  const res = useApi(`/schemes${qs({ q: f.q.trim(), category: f.category, state: f.state, group: f.group, elig: f.elig, sort: f.sort === "name" ? "" : f.sort, page: f.page, page_size: PAGE_SIZE })}`);
  const shown = res.data?.items || [];
  const total = res.data?.total ?? 0;
  const pages = res.data?.pages || 1;
  const page = Math.min(f.page, pages);

  return (
    <section className="container-x py-10">
      <h1 className="text-3xl sm:text-4xl">{t("explore.title")}</h1>
      <p className="mt-1 text-ink/70">{t("explore.sub")}</p>

      <div className="mt-6 rounded-2xl border border-forest/10 bg-white p-4 shadow-soft">
        <div className="relative">
          <label htmlFor="q" className="sr-only">{t("explore.search")}</label>
          <Search className="pointer-events-none absolute left-3 top-3 text-forest/50" size={20} />
          <input id="q" value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder={t("explore.search")}
            className="w-full rounded-xl border border-forest/20 py-2.5 pl-10 pr-3 text-base" />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select label={t("explore.category")} value={f.category} onChange={(v) => set("category", v)}>
            <option value="">{t("explore.allCat")}</option>
            {cats.map((c) => <option key={c.key} value={c.key}>{catName(c.key)}</option>)}
          </Select>
          <Select label={t("explore.state")} value={f.state} onChange={(v) => set("state", v)}>
            <option value="">{t("explore.allState")}</option>
            {states.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Select label={t("explore.group")} value={f.group} onChange={(v) => set("group", v)}>
            <option value="">{t("explore.allGroup")}</option>
            {groupKeys.map((g) => <option key={g} value={g}>{t(`explore.groups.${g}`)}</option>)}
          </Select>
          <Select label={t("explore.elig")} value={f.elig} onChange={(v) => set("elig", v)}>
            <option value="">{t("explore.anyElig")}</option>
            <option value="income">{t("explore.incomeBased")}</option>
            <option value="open">{t("explore.openAll")}</option>
          </Select>
          <Select label={t("explore.sort")} value={f.sort} onChange={(v) => set("sort", v === "name" ? "" : v)}>
            <option value="name">{t("explore.sortName")}</option>
            <option value="category">{t("explore.sortCat")}</option>
          </Select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p aria-live="polite" className="font-semibold text-forest">{res.loading ? t("common.loading") : `${total} ${t("explore.count")}`}</p>
          {hasFilters && <button onClick={() => setSp({}, { replace: true })} className="inline-flex items-center gap-1 rounded-full border border-forest/25 px-3 py-1.5 font-semibold text-forest hover:bg-forest/5"><X size={14} /> {t("explore.clear")}</button>}
        </div>
        {f.state && <p className="mt-2 text-xs text-ink/60">{t("explore.stateNote")}</p>}
      </div>

      <Status cards loading={res.loading && !res.data} error={res.error} onRetry={res.reload}>
      {shown.length === 0 ? (
        <div className="mt-10 grid place-items-center rounded-2xl border border-dashed border-forest/25 py-16 text-center">
          <SearchX className="text-gold" size={40} />
          <h2 className="mt-3 text-xl">{t("explore.none")}</h2>
          <p className="mt-1 text-ink/70">{t("explore.noneBody")}</p>
          <button onClick={() => setSp({}, { replace: true })} className="btn-primary mt-4 !py-2">{t("explore.clear")}</button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{shown.map((s) => <SchemeCard key={s.id} scheme={s} />)}</div>
      )}
      </Status>

      {pages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
          <button disabled={page <= 1} onClick={() => set("page", String(page - 1))} className="btn-ghost !py-2 disabled:opacity-40"><ChevronLeft size={16} /> {t("explore.prev")}</button>
          <span className="text-sm font-semibold text-forest">{t("explore.page")} {page} {t("explore.of")} {pages}</span>
          <button disabled={page >= pages} onClick={() => set("page", String(page + 1))} className="btn-ghost !py-2 disabled:opacity-40">{t("explore.next")} <ChevronRight size={16} /></button>
        </nav>
      )}
    </section>
  );
}
