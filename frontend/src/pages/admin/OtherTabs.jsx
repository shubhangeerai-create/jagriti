import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { api } from "../../services/api.js";
import { useApi } from "../../lib/useApi.js";
import { invalidateCategories, useCategories } from "../../lib/categories.js";
import { useAuth } from "../../context/AuthContext.jsx";
import Status from "../../components/Status.jsx";
import { box, Notice } from "./ui.jsx";

export function StatsTab() {
  const r = useApi("/admin/stats");
  const d = r.data;
  const cards = d && [["Schemes", d.schemes], ["Users", d.users], ["Admins", d.admins], ["Saved schemes", d.saved], ["Feedback messages", d.feedback]];
  return (
    <Status loading={r.loading} error={r.error} onRetry={r.reload}>
      {d && <>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">{cards.map(([k, v]) => <div key={k} className="rounded-2xl border border-forest/10 bg-white p-5 text-center"><div className="font-display text-3xl text-forest">{v}</div><div className="text-sm text-ink/70">{k}</div></div>)}</div>
        <h2 className="mt-6 text-xl">Schemes by category</h2>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{Object.entries(d.schemes_by_category).map(([k, v]) => <li key={k} className="rounded-xl bg-white p-3 text-sm"><b>{k}</b>: {v}</li>)}</ul>
      </>}
    </Status>
  );
}

export function CategoriesTab() {
  const list = useCategories();
  const [rows, setRows] = useState(null);
  const [note, setNote] = useState(null);
  const [nw, setNw] = useState({ key: "", en: "", hi: "" });
  useEffect(() => { if (rows === null && list.length) setRows(list); }, [list, rows]);
  const refresh = async () => { invalidateCategories(); setRows(await api("/categories", { auth: false })); };
  const run = async (fn, ok) => { setNote(null); try { await fn(); setNote({ ok: true, text: ok }); await refresh(); } catch (x) { setNote({ ok: false, text: x.message }); } };
  const edit = (k, lang, v) => setRows(rows.map((c) => (c.key === k ? { ...c, name: { ...c.name, [lang]: v } } : c)));

  return (
    <div>
      <Notice n={note} />
      <div className="space-y-2">
        {(rows || []).map((c) => (
          <div key={c.key} className="flex flex-wrap items-center gap-2 rounded-xl border border-forest/10 bg-white p-3">
            <code className="w-28 text-xs">{c.key}</code>
            <input aria-label={`${c.key} English name`} value={c.name.en} onChange={(e) => edit(c.key, "en", e.target.value)} className={`${box} !mt-0 w-40 flex-1`} />
            <input aria-label={`${c.key} Hindi name`} value={c.name.hi} onChange={(e) => edit(c.key, "hi", e.target.value)} className={`${box} !mt-0 w-40 flex-1`} />
            <button onClick={() => run(() => api(`/admin/categories/${c.key}`, { method: "PUT", body: { name: c.name } }), "Category updated.")} className="btn-ghost !px-3 !py-1.5 text-xs">Save</button>
            <button onClick={() => window.confirm(`Delete category "${c.key}"?`) && run(() => api(`/admin/categories/${c.key}`, { method: "DELETE" }), "Category deleted.")} className="btn-ghost !px-3 !py-1.5 text-xs !text-red-700" aria-label={`Delete ${c.key}`}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
      <form className="mt-5 flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-forest/30 p-3" onSubmit={(e) => { e.preventDefault(); run(() => api("/admin/categories", { method: "POST", body: { key: nw.key.trim(), name: { en: nw.en.trim(), hi: nw.hi.trim() } } }), "Category added.").then(() => setNw({ key: "", en: "", hi: "" })); }}>
        <label className="text-sm font-semibold text-forest">Key<input required value={nw.key} onChange={(e) => setNw({ ...nw, key: e.target.value })} placeholder="sports" className={`${box} w-32`} /></label>
        <label className="text-sm font-semibold text-forest">English name<input required value={nw.en} onChange={(e) => setNw({ ...nw, en: e.target.value })} className={`${box} w-44`} /></label>
        <label className="text-sm font-semibold text-forest">Hindi name<input value={nw.hi} onChange={(e) => setNw({ ...nw, hi: e.target.value })} className={`${box} w-44`} /></label>
        <button className="btn-primary !py-2">Add category</button>
      </form>
    </div>
  );
}

export function UsersTab() {
  const { user: me } = useAuth();
  const r = useApi("/admin/users");
  const [note, setNote] = useState(null);
  const act = async (fn, ok) => { setNote(null); try { await fn(); setNote({ ok: true, text: ok }); r.reload(); } catch (x) { setNote({ ok: false, text: x.message }); } };
  return (
    <div>
      <Notice n={note} />
      <Status loading={r.loading && !r.data} error={r.error} onRetry={r.reload}>
        <div className="overflow-x-auto rounded-2xl border border-forest/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-forest/5 text-forest"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3" /></tr></thead>
            <tbody>{(r.data || []).map((u) => (
              <tr key={u.id} className="border-t border-forest/10"><td className="p-3 font-semibold">{u.name}</td><td className="p-3">{u.email}</td><td className="p-3">{u.role}</td>
                <td className="flex gap-2 p-3">{u.id !== me.id && <>
                  <button onClick={() => act(() => api(`/admin/users/${u.id}/role`, { method: "PUT", body: { role: u.role === "admin" ? "user" : "admin" } }), "Role changed.")} className="btn-ghost !px-3 !py-1.5 text-xs">Make {u.role === "admin" ? "user" : "admin"}</button>
                  <button onClick={() => window.confirm(`Delete ${u.email}?`) && act(() => api(`/admin/users/${u.id}`, { method: "DELETE" }), "User deleted.")} className="btn-ghost !px-3 !py-1.5 text-xs !text-red-700" aria-label={`Delete ${u.email}`}><Trash2 size={14} /></button></>}
                </td></tr>))}</tbody>
          </table>
        </div>
      </Status>
    </div>
  );
}

export function FeedbackTab() {
  const r = useApi("/admin/feedback");
  return (
    <Status loading={r.loading} error={r.error} onRetry={r.reload}>
      {r.data?.length === 0 && <p className="rounded-xl border border-dashed border-forest/25 p-8 text-center text-ink/70">No messages yet.</p>}
      <ul className="space-y-3">{(r.data || []).map((f) => (
        <li key={f.id} className="rounded-xl border border-forest/10 bg-white p-4"><p className="font-semibold text-forest">{f.subject}</p><p className="text-xs text-ink/60">{f.name} · {f.email} · {new Date(f.created_at).toLocaleString()}</p><p className="mt-2 whitespace-pre-wrap text-sm">{f.message}</p></li>))}
      </ul>
    </Status>
  );
}
