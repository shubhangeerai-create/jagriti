import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLang } from "../context/LanguageContext.jsx";
import { api } from "../services/api.js";
import FormField, { inputCls, pwOk } from "../components/FormField.jsx";

export default function ResetPassword() {
  const { t } = useLang();
  const token = useSearchParams()[0].get("token");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);

  if (!token) return <section className="container-x py-20 text-center"><p>{t("auth.missingToken")}</p><Link to="/forgot-password" className="btn-primary mt-4">{t("auth.forgot")}</Link></section>;

  const submit = async (e) => {
    e.preventDefault();
    if (!pwOk(pw)) { setErr(t("auth.errors.password")); return; }
    setErr(""); setBusy(true);
    try { setDone((await api("/auth/reset-password", { method: "POST", body: { token, new_password: pw }, auth: false })).message); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <section className="container-x grid place-items-center py-14">
      <form onSubmit={submit} noValidate className="w-full max-w-md space-y-4 rounded-3xl border border-forest/10 bg-white p-6 shadow-soft sm:p-8">
        <h1 className="text-3xl">{t("auth.resetTitle")}</h1>
        {done ? <p role="status" className="rounded-xl bg-emerald/10 p-3">{done}</p> : (
          <>
            <FormField id="pw" label={t("auth.newPw")} error={err} hint={t("auth.pwHint")}><input id="pw" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className={inputCls} /></FormField>
            <button disabled={busy} className="btn-primary w-full disabled:opacity-60">{busy ? t("auth.wait") : t("auth.resetBtn")}</button>
          </>
        )}
        <Link to="/login" className="block text-sm font-semibold text-forest underline">{t("auth.backLogin")}</Link>
      </form>
    </section>
  );
}
