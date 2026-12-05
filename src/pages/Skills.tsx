import { motion } from "framer-motion";
import { Zap, Sparkles, Code2 } from "lucide-react";
import { skills } from "../data/userData";
import { useLanguage } from "../i18n/LanguageContext";
import SectionHeading from "../components/SectionHeading";

// Icônes Lucide utilisées quand une techno n'a pas de logo de marque disponible
// (voir le commentaire dans userData.ts).
const fallbackIcons = { zap: Zap, sparkles: Sparkles, code: Code2 };

const Skills = () => {
  const { t } = useLanguage();
  return (
    <section id="skills" className="relative z-10 pt-12 pb-10 md:pt-16 md:pb-12 scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        viewport={{ once: true, margin: "-80px" }}
        className="page"
      >
        <SectionHeading title={t.skills.heading} subtitle={t.skills.subheading} />

        {/* Une ligne par catégorie : libellé à gauche, technos à droite (pas de cartes à moitié vides) */}
        <div className="rounded-3xl border border-border bg-card px-4 sm:px-6 divide-y divide-border">
          {skills.map((categoryGroup) => (
            <div
              key={categoryGroup.categoryKey}
              className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-3 sm:gap-6 items-start py-4 sm:py-5"
            >
              <h3 className="text-sm font-semibold text-foreground sm:mt-2.5">
                {t.skills.categories[categoryGroup.categoryKey]}
              </h3>

              <div className="flex flex-wrap gap-2">
                {categoryGroup.items.map((item) => {
                  const Fallback = item.fallback ? fallbackIcons[item.fallback] : null;
                  return (
                    <div
                      key={item.name}
                      className="inline-flex items-center gap-2.5 pl-2.5 pr-3.5 py-2 rounded-xl border border-border bg-background"
                    >
                      <span className="w-6 h-6 flex items-center justify-center shrink-0">
                        {Fallback ? (
                          <Fallback size={18} className="text-muted" aria-hidden />
                        ) : (
                          <img
                            src={item.icon}
                            alt=""
                            loading="lazy"
                            className={`w-full h-full object-contain ${item.invertDark ? "dark:invert" : ""}`}
                          />
                        )}
                      </span>
                      <span className="text-sm font-semibold text-foreground whitespace-nowrap">
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default Skills;
