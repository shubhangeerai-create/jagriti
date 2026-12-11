import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Bookmark, BookmarkCheck, Share2, FileText, ListChecks, AlertTriangle, SearchX } from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useApi } from "../lib/useApi.js";
import { api } from "../services/api.js";
import { useCatName } from "../lib/categories.js";
import Status from "../components/Status.jsx";

function Block({ title, children }) {
  return <section className="rounded-2xl border border-forest/10 bg-white p-6"><h2 className="mb-3 text-xl">{title}</h2>{children}</section>;
}

export default function SchemeDetails() {
  const { id } = useParams();
  const { t, lang } = useLang();
  const nav = useNavigate();
  const { user } = useAuth();
  const catName = useCatName();
  const res = useApi(`/schemes/${id}`);
  const s = res.data;
  const savedList = useApi(user ? "/saved" : null);
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => { setSaved(!!savedList.data?.some((x) => x.id === id)); }, [savedList.data, id]);
  useEffect(() => { if (s) document.title = `${s.name[lang]} | Jagriti`; }, [s, lang]);
  useEffect(() => { if (user && s) api("/users/me/recent", { method: "POST", body: { scheme_id: id } }).catch(() => {}); }, [user, id, !!s]);

  if (res.status === 404) {
    return (
      <section className="container-x grid place-items-center py-24 text-center">
        <SearchX className="text-gold" size={40} />
        <h1 className="mt-3 text-2xl">{t("details.notFound")}</h1>
        <p className="mt-1 text-ink/70">{t("details.notFoundBody")}</p>
        <Link to="/schemes" className="btn-primary mt-5">{t("details.back")}</Link>
      </section>
    );
  }
  if (!s) return <section className="container-x py-10"><Status loading={res.loading} error={res.error} onRetry={res.reload} /></section>;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: s.name[lang], url });
      else { await navigator.clipboard.writeText(url); setMsg(t("details.copied")); setTimeout(() => setMsg(""), 2500); }
    } catch { /* user closed share sheet */ }
  };
  const toggle = async () => {
    if (!user) { nav("/login", { state: { from: `/schemes/${id}` } }); return; }
    try { await api(`/saved/${id}`, { method: saved ? "DELETE" : "POST" }); setSaved(!saved); setMsg(""); } catch (e) { setMsg(e.message); }
  };

  return (
    <section className="container-x py-10">
      <Link to="/schemes" className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline"><ArrowLeft size={16} /> {t("details.back")}</Link>

      <header className="mt-4 rounded-3xl bg-forest p-6 sm:p-10">
        <span className="rounded-full bg-gold px-3 py-1 text-sm font-semibold text-forest">{catName(s.category)}</span>
        <h1 className="mt-3 text-3xl !text-white sm:text-4xl">{s.name[lang]}</h1>
        <p className="mt-2 max-w-3xl text-lg text-white/85">{s.desc[lang]}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="btn-gold">{t("details.apply")} <ExternalLink size={16} /></a>
          <button onClick={toggle} aria-pressed={saved} className="btn border-2 border-white/40 text-white hover:bg-white/10">
            {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />} {saved ? t("details.saved") : t("details.save")}
          </button>
          <button onClick={share} className="btn border-2 border-white/40 text-white hover:bg-white/10"><Share2 size={18} /> {t("details.share")}</button>
        </div>
        <p role="status" className="mt-2 h-5 text-sm text-gold">{msg}</p>
      </header>

      <div className="mt-6 flex gap-3 rounded-2xl border border-gold/60 bg-gold/15 p-4 text-sm">
        <AlertTriangle className="mt-0.5 shrink-0 text-forest" size={18} />
        <p>{t("details.verifyNote")}</p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Block title={t("details.overview")}><p>{s.desc[lang]}</p></Block>
          <Block title={t("details.objectives")}><p>{s.objectives || "-"}</p><p className="mt-2 text-xs text-ink/55">{lang === "hi" && t("details.englishOnly")}</p></Block>
          <Block title={t("details.eligibility")}><p>{s.eligibility[lang]}</p></Block>
          <Block title={t("details.benefits")}><p>{s.benefits[lang]}</p></Block>
          <Block title={t("details.docs")}>
            <ul className="space-y-2">{(s.docs || []).map((d) => <li key={d} className="flex gap-2"><FileText size={18} className="mt-0.5 shrink-0 text-emerald" />{d}</li>)}</ul>
          </Block>
          <Block title={t("details.steps")}>
            <ol className="space-y-3">{(s.steps || []).map((st, i) => <li key={i} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold text-sm font-bold text-forest">{i + 1}</span><span>{st}</span></li>)}</ol>
          </Block>
          <Block title={t("details.faq")}>
            <div className="space-y-2">
              {t("details.faqs").map(([q, a]) => (
                <details key={q} className="rounded-xl border border-forest/10 p-3"><summary className="cursor-pointer font-semibold text-forest">{q}</summary><p className="mt-2 text-sm text-ink/80">{a}</p></details>
              ))}
            </div>
          </Block>
        </div>

        <aside className="space-y-5">
          <Block title={t("details.dept")}><p>{s.dept[lang]}</p></Block>
          <Block title={t("details.site")}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-all font-semibold text-forest underline">{s.url.replace(/^https?:\/\//, "")}</a>
            <p className="mt-3 text-sm text-ink/70">{t("explore.updated")}: {s.lastVerified || t("explore.notVerified")}</p>
          </Block>
          <p className="flex gap-2 text-xs text-ink/60"><ListChecks size={16} className="shrink-0" />{t("details.storedNote")}</p>
        </aside>
      </div>
    </section>
  );
}
