import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LanguageContext.jsx";
import { useCategories, useCatName } from "../lib/categories.js";

export function About() {
  const { t } = useLang();
  useEffect(() => { document.title = `${t("pages.aboutTitle")} | Jagriti`; }, [t]);
  return (
    <section className="container-x max-w-3xl py-10">
      <h1 className="text-3xl sm:text-4xl">{t("pages.aboutTitle")}</h1>
      <div className="mt-5 space-y-4 text-lg leading-relaxed">{t("pages.about").map((p) => <p key={p}>{p}</p>)}</div>
      <Link to="/schemes" className="btn-primary mt-8">{t("hero.explore")}</Link>
    </section>
  );
}

export function Privacy() {
  const { t } = useLang();
  useEffect(() => { document.title = `${t("pages.privacyTitle")} | Jagriti`; }, [t]);
  return (
    <section className="container-x max-w-3xl py-10">
      <h1 className="text-3xl sm:text-4xl">{t("pages.privacyTitle")}</h1>
      <div className="mt-5 space-y-5">{t("pages.privacy").map(([h, p]) => <div key={h}><h2 className="text-xl">{h}</h2><p className="mt-1">{p}</p></div>)}</div>
    </section>
  );
}

export function Categories() {
  const { t } = useLang();
  const list = useCategories();
  const name = useCatName();
  useEffect(() => { document.title = `${t("pages.catTitle")} | Jagriti`; }, [t]);
  return (
    <section className="container-x py-10">
      <h1 className="text-3xl sm:text-4xl">{t("pages.catTitle")}</h1>
      <p className="mt-1 text-ink/70">{t("pages.catSub")}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((c) => (
          <Link key={c.key} to={`/schemes?category=${c.key}`} className="rounded-2xl border border-forest/10 bg-white p-6 font-display text-xl text-forest shadow-soft transition-transform hover:-translate-y-1">{name(c.key)}</Link>
        ))}
      </div>
    </section>
  );
}
