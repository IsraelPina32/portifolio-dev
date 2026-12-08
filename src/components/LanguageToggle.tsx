import { motion } from "framer-motion";
import { useLanguage } from "@/i18n/useLanguage";
import type { Lang } from "@/i18n/translations";

const OPTIONS: { value: Lang; short: string }[] = [
  { value: "pt", short: "PT" },
  { value: "en", short: "EN" },
];

/** Seletor de idioma no estilo "segmented control" da Apple, em vidro fosco. */
export const LanguageToggle = ({ className = "" }: { className?: string }) => {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="radiogroup"
      aria-label={t.langToggle.label}
      className={`inline-flex items-center gap-0.5 p-1 rounded-full border border-white/15 bg-white/10 backdrop-blur-xl backdrop-saturate-150 shadow-[0_8px_30px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.12)] ${className}`}
    >
      {OPTIONS.map((opt) => {
        const active = lang === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={t.langToggle[opt.value]}
            title={t.langToggle[opt.value]}
            onClick={() => setLang(opt.value)}
            className={`relative px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium tracking-wide transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
              active ? "text-black" : "text-foreground/70 hover:text-foreground"
            }`}
          >
            {active && (
              <motion.span
                layoutId="lang-thumb"
                className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative z-10">{opt.short}</span>
          </button>
        );
      })}
    </div>
  );
};
