import { Link } from "react-router-dom";
import { ArrowRight, Building2, Gift, UserCheck } from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";
import { useCatName } from "../lib/categories.js";
import { styleFor } from "../lib/catStyle.js";

export default function SchemeCard({ scheme }) {
  const { lang, t } = useLang();
  const catName = useCatName();
  const st = styleFor(scheme.category);
  const Icon = st.icon;
  const grad = `linear-gradient(135deg, ${st.from}, ${st.to})`;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-forest/10 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-16px_rgba(20,83,45,.45)]">
      <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: grad }} aria-hidden="true" />
      <div className="mb-3 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl text-white shadow-sm transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" style={{ background: grad }}><Icon size={22} /></span>
        <span className="text-sm font-semibold text-forest">{catName(scheme.category)}</span>
      </div>
      <h3 className="text-xl leading-snug">{scheme.name[lang]}</h3>
      <p className="mt-2 text-[15px] text-ink/80">{scheme.desc[lang]}</p>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex gap-2"><UserCheck size={18} className="mt-0.5 shrink-0 text-emerald" /><div><dt className="font-semibold">{t("featured.eligibility")}</dt><dd className="text-ink/75">{scheme.eligibility[lang]}</dd></div></div>
        <div className="flex gap-2"><Gift size={18} className="mt-0.5 shrink-0 text-emerald" /><div><dt className="font-semibold">{t("featured.benefits")}</dt><dd className="text-ink/75">{scheme.benefits[lang]}</dd></div></div>
        <div className="flex gap-2"><Building2 size={18} className="mt-0.5 shrink-0 text-emerald" /><div><dt className="font-semibold">{t("featured.dept")}</dt><dd className="text-ink/75">{scheme.dept[lang]}</dd></div></div>
      </dl>
      <p className="mt-4 text-xs text-ink/60">
        {t("explore.forWho")}: {(scheme.groups || []).map((g) => t(`explore.groups.${g}`)).join(", ")} · {t("explore.updated")}: {scheme.lastVerified || t("explore.notVerified")}
      </p>
      <Link to={`/schemes/${scheme.id}`} className="btn-primary mt-6 !w-full !py-2.5">{t("featured.view")} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Link>
    </article>
  );
}
