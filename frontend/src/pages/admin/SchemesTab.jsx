import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "../../services/api.js";
import { useApi } from "../../lib/useApi.js";
import { useCategories } from "../../lib/categories.js";
import { groupKeys } from "../../data/schemes.js";
import Status from "../../components/Status.jsx";
import { box, Lbl, Notice, Checks } from "./ui.jsx";

const OCC = ["farmer", "labour", "artisan", "selfemployed", "student", "homemaker", "other"];
const RCAT = ["farmer", "student", "worker", "other"];
const L = () => ({ en: "", hi: "" });
const blank = () => ({
  id: "", category: "", groups: [], name: L(), desc: L(), eligibility: L(), benefits: L(), dept: L(),
  url: "https://", lastVerified: "", objectives: "", docs: "", steps: "", states: "",
  rules: { categories: [], occupations: [], minAge: "", maxAge: "", maxBand: "", gender: "" },
});
const toForm = (s) => ({
  ...blank(), ...s, lastVerified: s.lastVerified || "", docs: (s.docs || []).join("\n"), steps: (s.steps || []).join("\n"),
  states: (s.states || []).join(", "), objectives: s.objectives || "",
  rules: { categories: s.rules?.categories || [], occupations: s.rules?.occupations || [], minAge: s.rules?.minAge ?? "", maxAge: s.rules?.maxAge ?? "", maxBand: s.rules?.maxBand ?? "", gender: s.rules?.gender || "" },
});
const lines = (t) => t.split("\n").map((x) => x.trim()).filter(Boolean);
const num = (v) => (v === "" ? null : Number(v));
const toPayload = (f, editing) => ({
  id: editing ? undefined : f.id.trim() || undefined,
  category: f.category, groups: f.groups, name: f.name, desc: f.desc, eligibility: f.eligibility, benefits: f.benefits, dept: f.dept,
  url: f.url.trim(), lastVerified: f.lastVerified || null, objectives: f.objectives, docs: lines(f.docs), steps: lines(f.steps),
  states: f.states.trim() ? f.states.split(",").map((x) => x.trim()).filter(Boolean) : null,
  rules: {
    categories: f.rules.categories.length ? f.rules.categories : null, occupations: f.rules.occupations.length ? f.rules.occupations : null,
    minAge: num(f.rules.minAge), maxAge: num(f.rules.maxAge), maxBand: num(f.rules.maxBand), gender: f.rules.gender || null,
  },
});

function Bi({ label, value, onChange, area }) {
  const Tag = area ? "textarea" : "input";
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Lbl label={`${label} (English)`}><Tag rows={2} value={value.en} onChange={(e) => onChange({ ...value, en: e.target.value })} className={box} /></Lbl>
      <Lbl label={`${label} (Hindi, optional)`}><Tag rows={2} value={value.hi} onChange={(e) => onChange({ ...value, hi: e.target.value })} className={box} /></Lbl>
    </div>
  );
}

export default function SchemesTab() {
  const [page, setPage] = useState(1);
  const res = useApi(`/schemes?page_size=10&page=${page}`);
  const cats = useCategories();
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const up = (k) => (v) => setForm({ ...form, [k]: v });
  const upr = (k) => (v) => setForm({ ...form, rules: { ...form.rules, [k]: v } });

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setNote(null);
    try {
      await api(editing ? `/admin/schemes/${form.id}` : "/admin/schemes", { method: editing ? "PUT" : "POST", body: toPayload(form, editing) });
      setNote({ ok: true, text: editing ? "Scheme updated." : "Scheme added." }); setForm(null); res.reload();
    } catch (x) { setNote({ ok: false, text: x.message }); } finally { setBusy(false); }
  };
  const del = async (s) => {
    if (!window.confirm(`Delete "${s.name.en}"? This cannot be undone.`)) return;
    try { await api(`/admin/schemes/${s.id}`, { method: "DELETE" }); setNote({ ok: true, text: "Scheme deleted." }); res.reload(); }
    catch (x) { setNote({ ok: false, text: x.message }); }
  };

  if (form) return (
    <form onSubmit={save} className="space-y-4 rounded-2xl border border-forest/10 bg-white p-5">
      <h2 className="text-xl">{editing ? `Edit: ${form.id}` : "Add a scheme"}</h2>
      <Notice n={note} />
      <div className="grid gap-3 sm:grid-cols-3">
        {!editing && <Lbl label="Id (optional, letters-numbers-dashes)"><input value={form.id} onChange={(e) => up("id")(e.target.value)} className={box} placeholder="made from name if empty" /></Lbl>}
        <Lbl label="Category"><select required value={form.category} onChange={(e) => up("category")(e.target.value)} className={box}><option value="">Choose</option>{cats.map((c) => <option key={c.key} value={c.key}>{c.name.en}</option>)}</select></Lbl>
        <Lbl label="Last verified (YYYY-MM-DD)"><input value={form.lastVerified} onChange={(e) => up("lastVerified")(e.target.value)} className={box} placeholder="2026-12-10" /></Lbl>
      </div>
      <Bi label="Name" value={form.name} onChange={up("name")} />
      <Bi label="Short description" value={form.desc} onChange={up("desc")} area />
      <Bi label="Eligibility" value={form.eligibility} onChange={up("eligibility")} area />
      <Bi label="Benefits" value={form.benefits} onChange={up("benefits")} area />
      <Bi label="Department" value={form.dept} onChange={up("dept")} />
      <Lbl label="Official website (https only)"><input required value={form.url} onChange={(e) => up("url")(e.target.value)} className={box} /></Lbl>
      <Lbl label="Objectives"><textarea rows={2} value={form.objectives} onChange={(e) => up("objectives")(e.target.value)} className={box} /></Lbl>
      <div className="grid gap-3 sm:grid-cols-2">
        <Lbl label="Documents (one per line)"><textarea rows={4} value={form.docs} onChange={(e) => up("docs")(e.target.value)} className={box} /></Lbl>
        <Lbl label="How to apply (one step per line)"><textarea rows={4} value={form.steps} onChange={(e) => up("steps")(e.target.value)} className={box} /></Lbl>
      </div>
      <Lbl label="Who it is for (filter groups)"><Checks options={groupKeys} value={form.groups} onChange={up("groups")} /></Lbl>
      <Lbl label="States (comma separated; leave empty for a national scheme)"><input value={form.states} onChange={(e) => up("states")(e.target.value)} className={box} /></Lbl>
      <fieldset className="rounded-xl border border-forest/15 p-3">
        <legend className="px-1 text-sm font-semibold text-forest">Eligibility checker rules (leave empty = no condition)</legend>
        <div className="grid gap-3 sm:grid-cols-4">
          <Lbl label="Min age"><input type="number" min="0" max="120" value={form.rules.minAge} onChange={(e) => upr("minAge")(e.target.value)} className={box} /></Lbl>
          <Lbl label="Max age"><input type="number" min="0" max="120" value={form.rules.maxAge} onChange={(e) => upr("maxAge")(e.target.value)} className={box} /></Lbl>
          <Lbl label="Highest income band"><select value={form.rules.maxBand} onChange={(e) => upr("maxBand")(e.target.value)} className={box}><option value="">No limit</option><option value="0">Below 1 lakh</option><option value="1">Up to 3 lakh</option><option value="2">Up to 6 lakh</option><option value="3">Any</option></select></Lbl>
          <Lbl label="Gender"><select value={form.rules.gender} onChange={(e) => upr("gender")(e.target.value)} className={box}><option value="">Any</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></select></Lbl>
        </div>
        <Lbl label="Person must be a" className="mt-3"><Checks options={RCAT} value={form.rules.categories} onChange={upr("categories")} /></Lbl>
        <Lbl label="Occupation must be" className="mt-3"><Checks options={OCC} value={form.rules.occupations} onChange={upr("occupations")} /></Lbl>
      </fieldset>
      <div className="flex gap-3"><button disabled={busy} className="btn-primary !py-2 disabled:opacity-60">{busy ? "Saving..." : "Save scheme"}</button><button type="button" onClick={() => { setForm(null); setNote(null); }} className="btn-ghost !py-2">Cancel</button></div>
    </form>
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><h2 className="text-xl">Schemes ({res.data?.total ?? "..."})</h2><button onClick={() => { setForm(blank()); setEditing(false); setNote(null); }} className="btn-primary !py-2"><Plus size={16} /> Add scheme</button></div>
      <Notice n={note} />
      <Status loading={res.loading && !res.data} error={res.error} onRetry={res.reload}>
        <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-forest/5 text-forest"><tr><th className="p-3">Name</th><th className="p-3">Category</th><th className="p-3">Verified</th><th className="p-3" /></tr></thead>
            <tbody>{(res.data?.items || []).map((s) => (
              <tr key={s.id} className="border-t border-forest/10">
                <td className="p-3 font-semibold">{s.name.en}<div className="text-xs font-normal text-ink/55">{s.id}</div></td><td className="p-3">{s.category}</td><td className="p-3">{s.lastVerified || "No"}</td>
                <td className="flex gap-2 p-3">
                  <button onClick={() => { setForm(toForm(s)); setEditing(true); setNote(null); }} className="btn-ghost !px-3 !py-1.5 text-xs" aria-label={`Edit ${s.name.en}`}><Pencil size={14} /> Edit</button>
                  <button onClick={() => del(s)} className="btn-ghost !px-3 !py-1.5 text-xs !text-red-700" aria-label={`Delete ${s.name.en}`}><Trash2 size={14} /></button>
                </td>
              </tr>))}</tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-ghost !py-1.5 disabled:opacity-40">Previous</button>
          <span>Page {page} of {res.data?.pages || 1}</span>
          <button disabled={page >= (res.data?.pages || 1)} onClick={() => setPage(page + 1)} className="btn-ghost !py-1.5 disabled:opacity-40">Next</button>
        </div>
      </Status>
    </div>
  );
}
