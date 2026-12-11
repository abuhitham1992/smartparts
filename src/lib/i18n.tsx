import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { dict, arabicDataLabels, type DictKey } from "./translations";

export type Lang = "en" | "ar";
type Ctx = {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: (k: DictKey) => string;
  dataLabel: (value: string) => string;
  toggleLang: () => void;
};
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("lang");
    if (saved === "ar" || saved === "en") setLang(saved);
  }, []);
  const dir = lang === "ar" ? "rtl" : "ltr";
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem("lang", lang);
  }, [lang, dir]);
  const t = (k: DictKey) => dict[lang][k] ?? k;
  return (
    <I18nContext.Provider
      value={{
        lang,
        dir,
        t,
        dataLabel: (value) => (lang === "ar" ? (arabicDataLabels[value] ?? value) : value),
        toggleLang: () => setLang((l) => (l === "en" ? "ar" : "en")),
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const c = useContext(I18nContext);
  if (!c) throw new Error("useI18n outside provider");
  return c;
}
