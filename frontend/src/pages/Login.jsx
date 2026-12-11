import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useLang } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import FormField, { inputCls, EMAIL_RE } from "../components/FormField.jsx";

export default function Login() {
  const { t, setLang } = useLang();
  const { login } = useAuth();
  const nav = useNavigate();
  const from = useLocation().state?.from || "/dashboard";
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState({});
  const [serverErr, setServerErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.title = `${t("auth.loginTitle")} | Jagriti`; }, [t]);

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!EMAIL_RE.test(f.email)) er.email = t("auth.errors.email");
    if (!f.password) er.password = t("auth.errors.required");
    setErr(er); setServerErr("");
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const u = await login(f.email.trim(), f.password);
      if (u.preferred_language) setLang(u.preferred_language);
      nav(from, { replace: true });
    } catch (x) { setServerErr(x.message); } finally { setBusy(false); }
  };

  return (
    <section className="container-x grid place-items-center py-14">
      <form onSubmit={submit} noValidate className="w-full max-w-md space-y-4 rounded-3xl border border-forest/10 bg-white p-6 shadow-soft sm:p-8">
        <h1 className="text-3xl">{t("auth.loginTitle")}</h1>
        <p className="text-ink/70">{t("auth.loginSub")}</p>
        {serverErr && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{serverErr}</p>}
        <FormField id="email" label={t("auth.email")} error={err.email}>
          <input id="email" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={inputCls} />
        </FormField>
        <FormField id="password" label={t("auth.password")} error={err.password}>
          <input id="password" type="password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className={inputCls} />
        </FormField>
        <button disabled={busy} className="btn-primary w-full disabled:opacity-60">{busy ? t("auth.wait") : t("auth.loginBtn")}</button>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <Link to="/forgot-password" className="font-semibold text-forest underline">{t("auth.forgot")}</Link>
          <span>{t("auth.noAccount")} <Link to="/register" className="font-semibold text-forest underline">{t("nav.register")}</Link></span>
        </div>
      </form>
    </section>
  );
}
