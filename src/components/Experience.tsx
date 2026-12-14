import { Card } from "@/components/ui/card";
import { Building2, Briefcase, Trophy, Trees, Users } from "lucide-react";

import { useLanguage } from "@/i18n/useLanguage";

// Ícones e cor do ícone na mesma ordem dos itens de t.experience.items (textos em src/i18n/translations.ts)
const icons = [Building2, Briefcase, Trophy, Trees];
const iconStyles = [
  "bg-brand/10 group-hover:bg-brand/20 text-brand group-hover:text-brand-light",
  "bg-brand/10 group-hover:bg-brand/20 text-brand group-hover:text-brand-light",
  "bg-award/10 group-hover:bg-award/20 text-award",
  "bg-amazon/10 group-hover:bg-amazon/20 text-amazon",
];

export const Experience = () => {
  const { t } = useLanguage();
  const experiences = t.experience.items.map((item, i) => ({
    ...item,
    icon: icons[i] ?? Briefcase,
    iconStyle: iconStyles[i] ?? iconStyles[0],
  }));

  return (
    <section className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-background relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute bottom-0 right-0 w-48 h-48 sm:w-72 sm:h-72 bg-brand/5 rounded-full blur-3xl -z-10" />

      <div className="max-w-6xl mx-auto space-y-8 sm:space-y-12">
        <div className="text-center space-y-4 animate-fade-in">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
            {t.experience.title}
          </h2>
          <div className="h-px w-12 sm:w-16 mx-auto bg-gradient-to-r from-transparent via-brand to-transparent" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {experiences.map((exp, index) => {
            const Icon = exp.icon;
            return (
              <Card 
                key={index}
                className="p-6 sm:p-8 shadow-card hover:shadow-glow hover-lift hover-glow animate-slide-up border-border/50 hover:border-brand/50 transition-dramatic group"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-start gap-4">
                    <div className={`p-3 rounded-full hover-scale transition-smooth ${exp.iconStyle}`}>
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6 transition-smooth" />
                    </div>
                    <div className="flex-1 space-y-2">
                      {exp.award && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-award/40 bg-award/10 px-3 py-1 text-xs font-medium text-award shadow-[0_0_18px_hsl(var(--award)/0.25)]">
                          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                          {exp.award}
                        </span>
                      )}
                      <h3 className="text-xl sm:text-2xl font-semibold group-hover:text-brand transition-smooth">
                        {exp.company}
                      </h3>
                      <p className="text-base sm:text-lg text-brand font-light">
                        {exp.role}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {exp.location}
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent group-hover:via-brand/50 transition-smooth" />

                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-light">
                    {exp.description}
                  </p>

                  {exp.team && (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
                      <span>
                        <span className="text-foreground/80">{t.experience.team}:</span>{" "}
                        {exp.team.join(", ")}
                      </span>
                    </p>
                  )}

                  {exp.technologies && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {exp.technologies.map((tech, techIndex) => (
                        <span 
                          key={techIndex}
                          className="px-3 py-1 text-xs sm:text-sm bg-muted/50 text-muted-foreground rounded-full border border-border/50 hover:border-brand/50 hover:text-brand transition-smooth"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
