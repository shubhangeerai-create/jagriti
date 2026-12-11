import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, ShieldCheck } from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useApi } from "../lib/useApi.js";
import { api } from "../services/api.js";
import { useCategories, useCatName } from "../lib/categories.js";
import { states } from "../data/schemes.js";
import SchemeCard from "../components/SchemeCard.jsx";
import Status from "../components/Status.jsx";
import FormField, { inputCls } from "../components/FormField.jsx";

export default function Dashboard() {
  const { t, setLang } = useLang();
  const { user, setUser } = useAuth();
  const [tab, setTab] = useState("saved");
  const saved = useApi("/saved");
  const recent = useApi(tab === "recent" ? "/users/me/recent" : null);
  const cats = useCategories();
  const catName = useCatName();
  const [form, setForm] = useState({ name: user.name, preferred_language: user.preferred_language, state: user.preferences?.state || "", categories: user.preferences?.categories || [] });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.title = `${t("dash.title")} | Jagriti`; }, [t]);

  const remove = async (id) => {
    try { await api(`/saved/${id}`, { method: "DELETE" }); saved.reload(); } catch (e) { setMsg({ ok: false, text: e.message }); }
  };
  const toggleCat = (k) => setForm({ ...form, categories: form.categories.includes(k) ? form.categories.filter((x) => x !== k) : [...form.categories, k] });
  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) { setMsg({ ok: false, text: t("auth.errors.name") }); return; }
    setBusy(true); setMsg(null);
    try {
      const u = await api("/users/me", { method: "PUT", body: { name: form.name.trim(), preferred_language: form.preferred_language, preferences: { state: form.state || null, categories: form.categories } } });
      setUser(u); setLang(u.preferred_language); setMsg({ ok: true, text: t("dash.savedOk") });
    } catch (x) { setMsg({ ok: false, text: x.message }); } finally { setBusy(false); }
  };

  const tabs = [["saved", t("dash.saved")], ["recent", t("dash.recent")], ["profile", t("dash.profile")]];
  const grid = (items, emptyText, withRemove) => items.length === 0 ? (
    <div className="grid place-items-center rounded-2xl border border-dashed border-forest/25 py-14 text-center">
      <p className="text-ink/70">{emptyText}</p><Link to="/schemes" className="btn-primary mt-4 !py-2">{t("dash.explore")}</Link>
    </div>
  ) : (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {items.map((s) => (
        <div key={s.id} className="flex flex-col gap-2">
          <SchemeCard scheme={s} />
          {withRemove && <button onClick={() => remove(s.id)} className="btn-ghost !py-2 text-sm"><Trash2 size={16} /> {t("dash.remove")}</button>}
        </div>
      ))}
    </div>
  );

  return (
    <section className="container-x py-10">
      <h1 className="text-3xl sm:text-4xl">{t("dash.title")}</h1>
      <p className="mt-1 text-ink/70">{t("dash.hello")}, {user.name}</p>
      {user.role === "admin" && <Link to="/admin" className="btn-gold mt-3 !py-2"><ShieldCheck size={18} /> {t("dash.adminLink")}</Link>}

      <div className="mt-6 flex gap-2 overflow-x-auto" role="tablist">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`whitespace-nowrap rounded-full px-4 py-2 font-semibold ${tab === k ? "bg-forest text-white" : "border border-forest/25 text-forest hover:bg-forest/5"}`}>{label}</button>
        ))}
      </div>

      <div className="mt-6">
        {msg && tab !== "profile" && <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{msg.text}</p>}
        {tab === "saved" && <Status loading={saved.loading} error={saved.error} onRetry={saved.reload}>{saved.data && grid(saved.data, t("dash.noSaved"), true)}</Status>}
        {tab === "recent" && <Status loading={recent.loading} error={recent.error} onRetry={recent.reload}>{recent.data && grid(recent.data, t("dash.noRecent"), false)}</Status>}
        {tab === "profile" && (
          <form onSubmit={submit} className="grid max-w-2xl gap-4 rounded-2xl border border-forest/10 bg-white p-5 shadow-soft sm:grid-cols-2 sm:p-6">
            <FormField id="pname" label={t("auth.name")}><input id="pname" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></FormField>
            <FormField id="pemail" label={t("auth.email")}><input id="pemail" value={user.email} disabled className={`${inputCls} bg-forest/5`} /></FormField>
            <FormField id="plang" label={t("auth.language")}>
              <select id="plang" value={form.preferred_language} onChange={(e) => setForm({ ...form, preferred_language: e.target.value })} className={inputCls}><option value="en">English</option><option value="hi">हिंदी</option></select>
            </FormField>
            <FormField id="pstate" label={t("dash.prefState")}>
              <select id="pstate" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={inputCls}><option value="">{t("dash.noState")}</option>{states.map((s) => <option key={s}>{s}</option>)}</select>
            </FormField>
            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-semibold text-forest">{t("dash.prefCats")}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {cats.map((c) => (
                  <label key={c.key} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-semibold ${form.categories.includes(c.key) ? "border-forest bg-forest text-white" : "border-forest/25 text-forest"}`}>
                    <input type="checkbox" className="sr-only" checked={form.categories.includes(c.key)} onChange={() => toggleCat(c.key)} /> {catName(c.key)}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="sm:col-span-2">
              <button disabled={busy} className="btn-primary disabled:opacity-60">{busy ? t("auth.wait") : t("dash.save")}</button>
              {msg && <p role="status" className={`mt-3 rounded-xl p-3 text-sm ${msg.ok ? "bg-emerald/10 text-forest" : "bg-red-50 text-red-800"}`}>{msg.text}</p>}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
