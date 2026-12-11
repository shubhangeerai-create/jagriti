import { useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LanguageContext.jsx";
import { api } from "../services/api.js";
import FormField, { inputCls, EMAIL_RE } from "../components/FormField.jsx";

export default function ForgotPassword() {
  const { t } = useLang();
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) { setErr(t("auth.errors.email")); return; }
    setErr(""); setBusy(true);
    try { setRes(await api("/auth/forgot-password", { method: "POST", body: { email: email.trim() }, auth: false })); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <section className="container-x grid place-items-center py-14">
      <form onSubmit={submit} noValidate className="w-full max-w-md space-y-4 rounded-3xl border border-forest/10 bg-white p-6 shadow-soft sm:p-8">
        <h1 className="text-3xl">{t("auth.forgotTitle")}</h1>
        <p className="text-ink/70">{t("auth.forgotSub")}</p>
        <FormField id="email" label={t("auth.email")} error={err}><input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></FormField>
        <button disabled={busy} className="btn-primary w-full disabled:opacity-60">{busy ? t("auth.wait") : t("auth.sendLink")}</button>
        {res && <p role="status" className="rounded-xl bg-emerald/10 p-3 text-sm">{res.message}</p>}
        {res?.dev_reset_token && (
          <div className="rounded-xl border border-gold/60 bg-gold/15 p-3 text-sm">
            <p>{t("auth.devNote")}</p>
            <Link to={`/reset-password?token=${encodeURIComponent(res.dev_reset_token)}`} className="mt-2 inline-block font-semibold text-forest underline">{t("auth.devLink")}</Link>
          </div>
        )}
        <Link to="/login" className="block text-sm font-semibold text-forest underline">{t("auth.backLogin")}</Link>
      </form>
    </section>
  );
}
