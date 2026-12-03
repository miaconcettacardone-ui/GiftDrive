import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import CONFIG from "./config.js";
import { fromSheet } from "./sheet.js";
import { getContent, getProgress } from "../lib/api.js";
import { derive } from "../lib/derive.js";

const STORE_KEY = "giftdrive-content-v1";
const Ctx = createContext(null);

// Loads the content from the Google Sheet (falls back to the last saved copy,
// then to config.js) plus the live pledge numbers, and shares them with every page.
export function SiteProvider({ children }) {
  const [S, setS] = useState(CONFIG);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      let content = null;
      let prog = null;
      if (CONFIG.formEndpoint) {
        try {
          const j = await getContent(CONFIG.formEndpoint);
          if (j && j.ok && j.content) {
            content = j.content;
            prog = j.progress || null;
            try { localStorage.setItem(STORE_KEY, JSON.stringify(content)); } catch (_) {}
          }
        } catch (e) {
          console.warn("Couldn't load the sheet; using the last saved copy", e);
          try { content = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (_) {}
        }
      }
      if (!alive) return;
      if (content) {
        try {
          setS({ ...CONFIG, ...fromSheet(content, CONFIG) });
        } catch (e) {
          console.warn("Sheet content couldn't be used; showing the built-in copy", e);
        }
      }
      if (prog) setProgress(prog);
      setLoading(false);
      if (!prog && CONFIG.formEndpoint) {
        try {
          const p = await getProgress(CONFIG.formEndpoint);
          if (alive && p && p.ok) setProgress(p);
        } catch (_) {}
      }
    })();
    return () => { alive = false; };
  }, []);

  const refreshProgress = useCallback(async () => {
    if (!CONFIG.formEndpoint) return;
    try {
      const p = await getProgress(CONFIG.formEndpoint);
      if (p && p.ok) setProgress(p);
    } catch (_) {}
  }, []);

  const value = useMemo(() => ({ ...derive(S, progress), loading, refreshProgress }), [S, progress, loading, refreshProgress]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSite = () => useContext(Ctx);
