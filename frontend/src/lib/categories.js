import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import { useLang } from "../context/LanguageContext.jsx";

let cache = null;
let pending = null;

export function loadCategories() {
  if (cache) return Promise.resolve(cache);
  pending ||= api("/categories", { auth: false }).then((c) => (cache = c)).catch(() => []).finally(() => { pending = null; });
  return pending;
}
export const invalidateCategories = () => { cache = null; };

export function useCategories() {
  const [list, setList] = useState(cache || []);
  useEffect(() => { loadCategories().then(setList); }, []);
  return list;
}

// Returns a function: key -> name in the current language (works for categories added by the admin too)
export function useCatName() {
  const { t, lang } = useLang();
  const list = useCategories();
  return (key) => {
    const c = list.find((x) => x.key === key);
    if (c && c.name && c.name[lang]) return c.name[lang];
    const v = t(`cat.${key}`);
    return v.startsWith("cat.") ? key : v;
  };
}
