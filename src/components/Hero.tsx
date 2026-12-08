import { Button } from "@/components/ui/button";
import { Github, Linkedin, Mail } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { MatrixRain } from "@/components/MatrixRain";
import { HologramAndroid } from "@/components/HologramAndroid";
import { LightCurtain } from "@/components/LightCurtain";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useLanguage } from "@/i18n/useLanguage";

export const Hero = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const scrollToProjects = () => {
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20 bg-background overflow-hidden"
    >
      {/* Fundo: cortina de luz + chuva Matrix suave */}
      <LightCurtain className="absolute inset-0 z-0" />
      <MatrixRain className="absolute inset-0 z-0 opacity-15 pointer-events-none" />

      {/* Gradiente para suavizar o fundo */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-transparent to-muted/30 z-0" />

      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-foreground/20 to-transparent z-10" />
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-foreground/20 to-transparent z-10" />

      {/* Seletor de idioma (canto esquerdo) */}
      <LanguageToggle className="absolute top-5 left-4 sm:top-6 sm:left-6 lg:left-8 z-20 animate-fade-in" />

      <div className="relative z-10 max-w-6xl w-full flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12">
        {/* Androide */}
        <div className="w-48 sm:w-60 lg:w-[22rem] xl:w-[26rem] shrink-0 lg:order-2 animate-fade-in">
          <HologramAndroid trackRef={sectionRef} />
        </div>

        <div
          className="flex-1 text-center lg:text-left space-y-8 transition-transform duration-300 ease-out"
          style={{
            transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
          }}
        >
          <div className="space-y-4 sm:space-y-6">
            <h1 className="text-5xl sm:text-6xl md:text-7xl xl:text-8xl font-bold tracking-tight animate-fade-in text-foreground">
              <span
                className="inline-block animate-slide-up"
                style={{ animationDelay: "0.1s" }}
              >
                Israel Pina
              </span>
            </h1>
            <div
              className="h-px w-24 sm:w-32 mx-auto lg:mx-0 bg-foreground/30 animate-scale-in"
              style={{ animationDelay: "0.3s" }}
            />
            <p
              className="text-xl sm:text-2xl md:text-3xl text-foreground/80 font-light tracking-wide animate-fade-in"
              style={{ animationDelay: "0.5s" }}
            >
              {t.hero.role}
            </p>
            <p
              className="text-sm sm:text-base md:text-lg text-foreground/60 font-light animate-fade-in"
              style={{ animationDelay: "0.7s" }}
            >
              {t.hero.location}
            </p>
          </div>

          <div
            className="flex items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-8 animate-fade-in"
            style={{ animationDelay: "0.9s" }}
          >
            <Button
              asChild
              variant="outline"
              size="icon"
              className="rounded-full border-foreground/30 hover:border-foreground hover:bg-foreground hover:text-background transition-smooth active:scale-90 shadow-apple"
            >
              <a
                href="https://github.com/IsraelPina32"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github className="h-4 w-4 sm:h-5 sm:w-5" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="icon"
              className="rounded-full border-foreground/30 hover:border-foreground hover:bg-foreground hover:text-background transition-smooth active:scale-90 shadow-apple"
            >
               <a href="https://www.linkedin.com/in/israel-coimbra-de-pina-65b258231/" target="_blank" rel="noopener noreferrer">
                <Linkedin className="h-4 w-4 sm:h-5 sm:w-5" />
              </a>
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full border-foreground/30 hover:border-foreground hover:bg-foreground hover:text-background transition-smooth active:scale-90 shadow-apple"
            >
              <a href="mailto:israelcoimbra4142@gmail.com" aria-label={t.hero.email}>
              <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
              </a>
            </Button>
          </div>

          <div className="pt-12 animate-fade-in" style={{ animationDelay: "1.1s" }}>
            <Button
              onClick={scrollToProjects}
              className="px-6 sm:px-8 py-5 sm:py-6 text-sm sm:text-base bg-foreground text-background hover:bg-foreground/90 transition-smooth active:scale-95 shadow-apple hover:shadow-luxury"
            >
              {t.hero.viewProjects}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
