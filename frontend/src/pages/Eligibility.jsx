import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, Sparkles, ArrowRight, SearchX } from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";
import { states } from "../data/schemes.js";
import { api } from "../services/api.js";

const empty = { age: "", state: "", occupation: "", income: "", gender: "", category: "" };
const required = ["age", "state", "occupation", "income", "category"];

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-forest">{label}</label>
      {children}
      {error && <p className="mt-1 text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}

export default function Eligibility() {
  const { t, lang } = useLang();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);
  const [apiErr, setApiErr] = useState("");
  const out = useRef(null);
  useEffect(() => { document.title = `${t("check.title")} | Jagriti`; }, [lang]);

  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const cls = "mt-1 w-full rounded-xl border border-forest/20 bg-white px-3 py-2.5 text-base";
  const opts = (group) => Object.keys(t(`check.${group}`)).map((k) => <option key={k} value={k}>{t(`check.${group}.${k}`)}</option>);

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    required.forEach((k) => { if (!form[k]) err[k] = t("check.required"); });
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true); setApiErr("");
    try {
      const body = { ...form, gender: form.gender || null };
      setResults((await api("/eligibility/match", { method: "POST", body, auth: false })).results);
    } catch (x) { setApiErr(x.message); setResults(null); } finally { setBusy(false); }
    setTimeout(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const reset = () => { setForm(empty); setErrors({}); setResults(null); };

  return (
    <section className="container-x py-10">
      <h1 className="text-3xl sm:text-4xl">{t("check.title")}</h1>
      <p className="mt-1 text-ink/70">{t("check.sub")}</p>

      <form onSubmit={submit} noValidate className="mt-6 grid gap-4 rounded-2xl border border-forest/10 bg-white p-5 shadow-soft sm:grid-cols-2 sm:p-6">
        <Field id="age" label={t("check.label.age")} error={errors.age}>
          <select id="age" value={form.age} onChange={upd("age")} className={cls}><option value="">{t("check.choose")}</option>{opts("age")}</select>
        </Field>
        <Field id="state" label={t("check.label.state")} error={errors.state}>
          <select id="state" value={form.state} onChange={upd("state")} className={cls}><option value="">{t("check.choose")}</option>{states.map((s) => <option key={s}>{s}</option>)}</select>
        </Field>
        <Field id="occupation" label={t("check.label.occupation")} error={errors.occupation}>
          <select id="occupation" value={form.occupation} onChange={upd("occupation")} className={cls}><option value="">{t("check.choose")}</option>{opts("occ")}</select>
        </Field>
        <Field id="income" label={t("check.label.income")} error={errors.income}>
          <select id="income" value={form.income} onChange={upd("income")} className={cls}><option value="">{t("check.choose")}</option>{opts("inc")}</select>
        </Field>
        <Field id="category" label={t("check.label.category")} error={errors.category}>
          <select id="category" value={form.category} onChange={upd("category")} className={cls}><option value="">{t("check.choose")}</option>{opts("cat")}</select>
        </Field>
        <Field id="gender" label={t("check.label.gender")}>
          <select id="gender" value={form.gender} onChange={upd("gender")} className={cls}><option value="">{t("check.choose")}</option>{opts("gen")}</select>
        </Field>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button disabled={busy} className="btn-primary disabled:opacity-60"><Sparkles size={18} /> {busy ? t("common.loading") : t("check.submit")}</button>
          <button type="button" onClick={reset} className="btn-ghost">{t("check.reset")}</button>
        </div>
      </form>

      <div className="mt-5 flex gap-3 rounded-2xl border border-gold/60 bg-gold/15 p-4 text-sm">
        <ShieldAlert className="mt-0.5 shrink-0 text-forest" size={18} /><p>{t("check.disclaimer")}</p>
      </div>

      <div ref={out} className="scroll-mt-24">
        {apiErr && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-3 text-red-800">{apiErr}</p>}
        {results && (results.length === 0 ? (
          <div className="mt-8 grid place-items-center rounded-2xl border border-dashed border-forest/25 py-14 text-center">
            <SearchX className="text-gold" size={36} /><p className="mt-2 text-ink/75">{t("check.none")}</p>
          </div>
        ) : (
          <>
            <h2 className="mt-8 text-2xl">{results.length} {t("check.found")}</h2>
            <ul className="mt-4 space-y-4">
              {results.map(({ scheme: s, why }) => (
                <li key={s.id} className="rounded-2xl border border-forest/10 bg-white p-5">
                  <h3 className="text-xl">{s.name[lang]}</h3>
                  <p className="mt-1 text-sm text-ink/75">{s.desc[lang]}</p>
                  <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                    <div><p className="font-semibold text-forest">{t("check.why")}</p><ul className="mt-1 list-disc pl-5 text-ink/80">{why.map((w) => <li key={w}>{t(`check.whyText.${w}`)}</li>)}</ul></div>
                    <div><p className="font-semibold text-forest">{t("check.req")}</p><p className="mt-1 text-ink/80">{s.eligibility[lang]}</p></div>
                  </div>
                  <Link to={`/schemes/${s.id}`} className="btn-primary mt-4 !py-2">{t("check.link")} <ArrowRight size={16} /></Link>
                </li>
              ))}
            </ul>
          </>
        ))}
      </div>
    </section>
  );
}
