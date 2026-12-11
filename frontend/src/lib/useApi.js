import { useEffect, useState } from "react";
import { api } from "../services/api.js";

// Loads `path` from the API. Pass null to skip. Call reload() to fetch again.
export function useApi(path) {
  const [s, setS] = useState({ data: null, error: null, status: null, loading: !!path });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!path) { setS({ data: null, error: null, status: null, loading: false }); return; }
    const ac = new AbortController();
    setS((x) => ({ ...x, loading: true, error: null }));
    api(path, { signal: ac.signal })
      .then((data) => setS({ data, error: null, status: 200, loading: false }))
      .catch((e) => { if (e.name !== "AbortError") setS({ data: null, error: e.message, status: e.status || 0, loading: false }); });
    return () => ac.abort();
  }, [path, n]);
  return { ...s, reload: () => setN((x) => x + 1) };
}
