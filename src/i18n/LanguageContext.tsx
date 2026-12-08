import { useEffect, useState, type ReactNode } from "react";
import { translations, type Lang } from "./translations";
import { LanguageContext } from "./context";

const STORAGE_KEY = "lang";

const initialLang = (): Lang => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "pt" || saved === "en") return saved;
  } catch {
    /* localStorage indisponível */
  }
  return "pt";
};

/** Guarda o idioma escolhido (PT-BR ou EN) e o lembra entre visitas. */
export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignora */
    }
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
};
