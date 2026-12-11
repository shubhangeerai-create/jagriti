import { useEffect, useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";
import { api } from "../services/api.js";
import FormField, { inputCls, EMAIL_RE } from "../components/FormField.jsx";

const empty = { name: "", email: "", subject: "", message: "" };

export default function Contact() {
  const { t } = useLang();
  const [f, setF] = useState(empty);
  const [err, setErr] = useState({});
  const [status, setStatus] = useState(null); // {ok, text}
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.title = `${t("contact.title")} | Jagriti`; }, [t]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = t("contact.errors.name");
    if (!EMAIL_RE.test(f.email)) er.email = t("contact.errors.email");
    if (f.subject.trim().length < 3) er.subject = t("contact.errors.subject");
    if (f.message.trim().length < 10) er.message = t("contact.errors.message");
    setErr(er); setStatus(null);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await api("/feedback", { method: "POST", body: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])), auth: false });
      setStatus({ ok: true, text: t("contact.ok") }); setF(empty);
    } catch (x) { setStatus({ ok: false, text: `${t("contact.fail")} ${x.message}` }); } finally { setBusy(false); }
  };

  return (
    <section className="container-x py-10">
      <h1 className="text-3xl sm:text-4xl">{t("contact.title")}</h1>
      <p className="mt-1 text-ink/70">{t("contact.sub")}</p>
      <form onSubmit={submit} noValidate className="mt-6 grid max-w-2xl gap-4 rounded-2xl border border-forest/10 bg-white p-5 shadow-soft sm:grid-cols-2 sm:p-6">
        <FormField id="name" label={t("contact.name")} error={err.name}><input id="name" value={f.name} onChange={set("name")} className={inputCls} /></FormField>
        <FormField id="email" label={t("contact.email")} error={err.email}><input id="email" type="email" value={f.email} onChange={set("email")} className={inputCls} /></FormField>
        <div className="sm:col-span-2"><FormField id="subject" label={t("contact.subject")} error={err.subject}><input id="subject" value={f.subject} onChange={set("subject")} className={inputCls} /></FormField></div>
        <div className="sm:col-span-2"><FormField id="message" label={t("contact.message")} error={err.message}><textarea id="message" rows={5} value={f.message} onChange={set("message")} className={inputCls} /></FormField></div>
        <div className="sm:col-span-2">
          <button disabled={busy} className="btn-primary disabled:opacity-60"><Send size={18} /> {busy ? t("contact.sending") : t("contact.send")}</button>
          {status && (
            <p role="status" className={`mt-3 flex items-start gap-2 rounded-xl p-3 text-sm ${status.ok ? "bg-emerald/10 text-forest" : "bg-red-50 text-red-800"}`}>
              {status.ok ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />} {status.text}
            </p>
          )}
        </div>
      </form>
      <p className="mt-4 text-sm text-ink/60">{t("contact.note")}</p>
    </section>
  );
}
