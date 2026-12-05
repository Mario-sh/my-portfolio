import { useState } from "react";
import { motion } from "framer-motion";
import { Github, ArrowUpRight, ArrowRight, Globe, Trophy, GraduationCap, BookOpen } from "lucide-react";
import clsx from "clsx";
import { Link } from "react-router-dom";
import { projectContent, type ProjectEntry } from "../i18n/content";
import { useLanguage } from "../i18n/LanguageContext";
import { getPost, postPath } from "../blog/posts";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import SectionHeading from "../components/SectionHeading";

const categories = Array.from(new Set(projectContent.fr.map((p) => p.category))) as ProjectEntry["category"][];

// Classes écrites en toutes lettres (pas de template interpolé) pour que Tailwind les détecte au build.
const categoryStyle: Record<ProjectEntry["category"], { icon: typeof Globe; chip: string }> = {
  web: { icon: Globe, chip: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20" },
  hackathon: { icon: Trophy, chip: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25" },
  university: { icon: GraduationCap, chip: "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/20" },
};

type Props = {
  /** nombre de projets affichés sur l'accueil (sans filtres) */
  limit?: number;
  /** page /projects : titre en h1 et filtres par catégorie */
  asPage?: boolean;
};

const Projects = ({ limit, asPage = false }: Props) => {
  const { t, lang } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<"all" | ProjectEntry["category"]>("all");
  useDocumentTitle(asPage ? `${t.projects.allHeading} — Mario Lokossou` : undefined);

  const filtered = projectContent[lang].filter((p) => activeCategory === "all" || p.category === activeCategory);
  const shown = limit ? filtered.slice(0, limit) : filtered;

  return (
    <section
      id="projects"
      className={clsx("relative z-10 scroll-mt-24", asPage ? "pt-28 md:pt-36 pb-16" : "pt-12 pb-10 md:pt-16 md:pb-12")}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        viewport={{ once: true, margin: "-80px" }}
        className="page"
      >
        <SectionHeading
          as={asPage ? "h1" : "h2"}
          title={asPage ? t.projects.allHeading : t.projects.heading}
          subtitle={t.projects.subheading}
        />

        {/* Filtres : seulement sur la page complète (sur l'accueil, la sélection est déjà faite) */}
        {asPage && (
          <div className="flex flex-wrap gap-2 mb-6" role="group">
            {(["all", ...categories] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                aria-pressed={activeCategory === cat}
                className={clsx(
                  "h-9 px-4 rounded-lg border text-sm font-semibold transition-colors",
                  activeCategory === cat
                    ? "bg-foreground text-background border-foreground"
                    : "bg-card text-muted border-border hover:text-foreground"
                )}
              >
                {cat === "all" ? t.projects.filterAll : t.projects.categories[cat]}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {shown.map((project, index) => {
            const { icon: CategoryIcon, chip } = categoryStyle[project.category];
            // Nombre impair : la dernière carte prend toute la largeur au lieu de laisser un trou.
            const lastAlone = index === shown.length - 1 && shown.length % 2 === 1;
            const story = getPost(project.story);

            return (
              <motion.article
                key={project.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (index % 2) * 0.06, duration: 0.5 }}
                className={clsx(
                  "rounded-3xl border border-border bg-card p-5 md:p-6 flex flex-col h-full",
                  lastAlone && "md:col-span-2"
                )}
              >
                <h3 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">{project.name}</h3>
                <p className={clsx("mt-2 text-base text-muted leading-relaxed flex-grow", lastAlone && "max-w-3xl")}>
                  {project.description || t.projects.fallbackDescription}
                </p>

                <ul className="mt-5 flex flex-wrap gap-1.5">
                  <li className={clsx("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold", chip)}>
                    <CategoryIcon size={13} aria-hidden />
                    {t.projects.categories[project.category]}
                  </li>
                  {project.tech.map((tech) => (
                    <li key={tech} className="px-2.5 py-1 rounded-md border border-border bg-background font-mono text-xs text-muted">
                      {tech}
                    </li>
                  ))}
                </ul>

                {(story || project.github || project.live) && (
                  <div className="mt-5 pt-5 border-t border-border flex flex-wrap items-center gap-2">
                    {story && (
                      <Link to={postPath(story.slug, lang)} className="btn btn-secondary btn-sm">
                        <BookOpen size={15} aria-hidden />
                        {t.blog.readStory}
                      </Link>
                    )}
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                        <Github size={15} aria-hidden />
                        {t.projects.source}
                      </a>
                    )}
                    {project.live && (
                      <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm ml-auto">
                        {t.projects.liveDemo}
                        <ArrowUpRight size={15} aria-hidden />
                      </a>
                    )}
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>

        {limit && filtered.length > limit && (
          <div className="mt-8">
            <Link to="/projects" className="btn btn-secondary">
              {t.projects.viewMore}
              <ArrowRight size={17} aria-hidden />
            </Link>
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default Projects;
