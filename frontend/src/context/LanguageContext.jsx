import { createContext, useContext, useEffect, useState } from "react";
import en from "../i18n/en.js";
import hi from "../i18n/hi.js";

const dict = { en, hi };
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem("jagriti_lang") || "en"; } catch { return "en"; }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem("jagriti_lang", lang); } catch { /* ignore */ }
  }, [lang]);

  // t("nav.home") -> text in the current language (falls back to English)
  const t = (key) => key.split(".").reduce((o, k) => o?.[k], dict[lang]) ??
    key.split(".").reduce((o, k) => o?.[k], dict.en) ?? key;

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export const useLang = () => useContext(LanguageContext);
