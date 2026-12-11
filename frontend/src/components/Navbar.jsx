import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, Languages, Sprout, LogOut } from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  ["/", "nav.home"], ["/schemes", "nav.schemes"], ["/eligibility", "nav.eligibility"], ["/categories", "nav.categories"],
  ["/about", "nav.about"], ["/contact", "nav.contact"],
];

export default function Navbar() {
  const { t, lang, setLang } = useLang();
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  const close = () => setOpen(false);
  const linkCls = ({ isActive }) =>
    `px-3 py-2 rounded-full text-[15px] font-semibold transition-colors ${isActive ? "bg-forest text-white" : "text-forest hover:bg-forest/10"}`;
  const out = () => { logout(); close(); nav("/"); };

  return (
    <header className={`sticky top-0 z-40 border-b border-forest/10 bg-paper/90 backdrop-blur transition-shadow ${scrolled ? "shadow-md" : ""}`}>
      <div className="container-x flex h-16 items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2" onClick={close}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-gold"><Sprout size={20} /></span>
          <span className="font-display text-2xl text-forest">{t("brand.name")}</span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
          {links.map(([to, key]) => <NavLink key={to} to={to} end={to === "/"} className={linkCls}>{t(key)}</NavLink>)}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={() => setLang(lang === "en" ? "hi" : "en")} aria-label="Change language"
            className="flex items-center gap-1.5 rounded-full border border-forest/25 px-3 py-1.5 text-sm font-semibold text-forest hover:bg-forest/5">
            <Languages size={16} /> {lang === "en" ? "हिंदी" : "English"}
          </button>
          {user ? (
            <>
              <NavLink to="/dashboard" className={linkCls}>{t("nav.dashboard")}</NavLink>
              {user.role === "admin" && <NavLink to="/admin" className="hidden rounded-full px-3 py-2 text-[15px] font-semibold text-forest hover:bg-forest/10 sm:inline-flex">{t("nav.admin")}</NavLink>}
              <button onClick={out} className="hidden items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-forest hover:bg-forest/10 sm:inline-flex"><LogOut size={16} /> {t("nav.logout")}</button>
            </>
          ) : (
            <>
              <Link to="/login" className="hidden px-3 py-2 text-sm font-semibold text-forest hover:underline sm:block">{t("nav.login")}</Link>
              <Link to="/register" className="btn-primary hidden !px-4 !py-2 text-sm sm:inline-flex">{t("nav.register")}</Link>
            </>
          )}
          <button className="rounded-lg p-2 text-forest xl:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t("nav.menu")}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="container-x flex flex-col gap-1 pb-4 xl:hidden" aria-label="Mobile">
          {links.map(([to, key]) => <NavLink key={to} to={to} end={to === "/"} className={linkCls} onClick={close}>{t(key)}</NavLink>)}
          <div className="mt-2 flex flex-wrap gap-2">
            {user ? (
              <>
                {user.role === "admin" && <Link to="/admin" className="btn-ghost flex-1 !py-2" onClick={close}>{t("nav.admin")}</Link>}
                <button onClick={out} className="btn-primary flex-1 !py-2">{t("nav.logout")}</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost flex-1 !py-2" onClick={close}>{t("nav.login")}</Link>
                <Link to="/register" className="btn-primary flex-1 !py-2" onClick={close}>{t("nav.register")}</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
