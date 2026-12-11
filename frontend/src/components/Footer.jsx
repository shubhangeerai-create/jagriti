import { Link } from "react-router-dom";
import { Sprout, ExternalLink } from "lucide-react";
import { useLang } from "../context/LanguageContext.jsx";
import { officialPortals } from "../data/schemes.js";

export default function Footer() {
  const { t } = useLang();
  return (
    <>
    <div className="mt-16 leading-[0] text-forest" aria-hidden="true"><svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="h-12 w-full"><path fill="currentColor" d="M0,40 C240,90 480,0 720,30 C960,60 1200,90 1440,30 L1440,80 L0,80Z" /></svg></div>
    <footer className="bg-forest text-white/90">
      <div className="container-x grid gap-10 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2"><Sprout className="text-gold" /><span className="font-display text-2xl text-white">{t("brand.name")}</span></div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">{t("footer.about")}</p>
          <p className="mt-3 text-sm text-white/60">{t("footer.contactNote")}</p>
        </div>
        <div>
          <h4 className="mb-3 font-display text-lg text-gold">{t("footer.links")}</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:underline" to="/schemes">{t("nav.schemes")}</Link></li>
            <li><Link className="hover:underline" to="/categories">{t("nav.categories")}</Link></li>
            <li><Link className="hover:underline" to="/about">{t("nav.about")}</Link></li>
            <li><Link className="hover:underline" to="/contact">{t("nav.contact")}</Link></li>
            <li><Link className="hover:underline" to="/privacy">{t("footer.legal")}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-display text-lg text-gold">{t("footer.portals")}</h4>
          <ul className="space-y-2 text-sm">
            {officialPortals.map((p) => (
              <li key={p.url}><a className="inline-flex items-center gap-1.5 hover:underline" href={p.url} target="_blank" rel="noopener noreferrer">{p.name} <ExternalLink size={13} /></a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15 py-4 text-center text-xs text-white/60">© {new Date().getFullYear()} {t("footer.rights")}</div>
    </footer>
    </>
  );
}
