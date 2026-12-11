import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLang } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import FormField, { inputCls, EMAIL_RE, pwOk } from "../components/FormField.jsx";

export default function Register() {
  const { t, lang } = useLang();
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", preferred_language: lang });
  const [err, setErr] = useState({});
  const [serverErr, setServerErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.title = `${t("auth.registerTitle")} | Jagriti`; }, [t]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = t("auth.errors.name");
    if (!EMAIL_RE.test(f.email)) er.email = t("auth.errors.email");
    if (!pwOk(f.password)) er.password = t("auth.errors.password");
    setErr(er); setServerErr("");
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await register({ ...f, name: f.name.trim(), email: f.email.trim() });
      nav("/dashboard", { replace: true });
    } catch (x) { setServerErr(x.message); } finally { setBusy(false); }
  };

  return (
    <section className="container-x grid place-items-center py-14">
      <form onSubmit={submit} noValidate className="w-full max-w-md space-y-4 rounded-3xl border border-forest/10 bg-white p-6 shadow-soft sm:p-8">
        <h1 className="text-3xl">{t("auth.registerTitle")}</h1>
        <p className="text-ink/70">{t("auth.registerSub")}</p>
        {serverErr && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{serverErr}</p>}
        <FormField id="name" label={t("auth.name")} error={err.name}><input id="name" autoComplete="name" value={f.name} onChange={set("name")} className={inputCls} /></FormField>
        <FormField id="email" label={t("auth.email")} error={err.email}><input id="email" type="email" autoComplete="email" value={f.email} onChange={set("email")} className={inputCls} /></FormField>
        <FormField id="password" label={t("auth.password")} error={err.password} hint={t("auth.pwHint")}><input id="password" type="password" autoComplete="new-password" value={f.password} onChange={set("password")} className={inputCls} /></FormField>
        <FormField id="lang" label={t("auth.language")}>
          <select id="lang" value={f.preferred_language} onChange={set("preferred_language")} className={inputCls}><option value="en">English</option><option value="hi">हिंदी</option></select>
        </FormField>
        <button disabled={busy} className="btn-primary w-full disabled:opacity-60">{busy ? t("auth.wait") : t("auth.registerBtn")}</button>
        <p className="text-sm">{t("auth.haveAccount")} <Link to="/login" className="font-semibold text-forest underline">{t("nav.login")}</Link></p>
      </form>
    </section>
  );
}
