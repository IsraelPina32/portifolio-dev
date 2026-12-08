import { useLanguage } from "@/i18n/useLanguage";

export const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="py-8 sm:py-10 lg:py-12 px-4 sm:px-6 lg:px-8 border-t border-border bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center space-y-3 sm:space-y-4">
          <div className="h-px w-16 mx-auto bg-gradient-to-r from-transparent via-brand to-transparent mb-4" />
          <p className="text-xs sm:text-base text-muted-foreground font-light">
            © {new Date().getFullYear()} Israel Pina. {t.footer.rights}
          </p>
          <p className="text-base text-brand/60 font-normal">
            {t.footer.tagline}
          </p>
          <p className="text-[11px] sm:text-xs text-muted-foreground/60 font-light">
            {t.footer.modelCredit}{" "}
            <a
              href="https://sketchfab.com/3d-models/female-head-textured-e774147bf2224e6f83ec89f67ec2ecb6"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground transition-smooth"
            >
              "Female Head Textured"
            </a>{" "}
            {t.footer.by}{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground transition-smooth"
            >
              CC BY 4.0
            </a>{" "}
            {t.footer.modified}
          </p>
        </div>
      </div>
    </footer>
  );
};
