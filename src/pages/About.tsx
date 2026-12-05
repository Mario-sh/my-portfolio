import { motion, AnimatePresence, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { ArrowRight, ArrowUpRight, Award, BookOpen, BriefcaseBusiness, Check, GraduationCap, Minus, Plus, Trophy } from "lucide-react";
import { personalInfo } from "../data/userData";
import { timelineContent, type TimelineEntry } from "../i18n/content";
import { useLanguage } from "../i18n/LanguageContext";
import { formatPostDate, getPost, postPath, resolvePostAsset } from "../blog/posts";
import { certificates, certificateText, getCertificate } from "../certificates/certificates";
import SectionHeading from "../components/SectionHeading";

/** "2026–2027" → "2026", "Sept. 2025" → "2025" */
const startYear = (year: string) => year.match(/\d{4}/)?.[0] ?? year;

// Mêmes couleurs que les catégories des cartes Projets (hackathon violet, formation émeraude, pro bleu).
const typeStyle: Record<TimelineEntry["type"], { icon: typeof Trophy; text: string; node: string }> = {
  education: {
    icon: GraduationCap,
    text: "text-emerald-700 dark:text-emerald-300",
    node: "bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300",
  },
  hackathon: {
    icon: Trophy,
    text: "text-violet-700 dark:text-violet-300",
    node: "bg-violet-500/15 border-violet-500/50 text-violet-700 dark:text-violet-300",
  },
  work: {
    icon: BriefcaseBusiness,
    text: "text-blue-700 dark:text-blue-300",
    node: "bg-blue-500/15 border-blue-500/50 text-blue-700 dark:text-blue-300",
  },
};

const About = () => {
  const { t, lang } = useLanguage();
  const timeline = timelineContent[lang];

  // Étape en cours de lecture : la colonne de gauche affiche son année pendant le défilement.
  const [active, setActive] = useState(0);
  const onReach = useCallback((index: number, reached: boolean) => {
    setActive((prev) => (reached ? Math.max(prev, index) : prev >= index ? Math.max(0, index - 1) : prev));
  }, []);
  const current = timeline[Math.min(active, timeline.length - 1)];
  const CurrentIcon = typeStyle[current.type].icon;

  return (
    <section id="about" className="relative z-10 pt-12 pb-10 md:pt-16 md:pb-12 scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        viewport={{ once: true, margin: "-80px" }}
        className="page"
      >
        <SectionHeading title={t.about.heading} subtitle={t.about.subheading} />

        {/* Présentation à gauche (fixe au défilement sur grand écran), parcours à droite */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <p className="text-base md:text-xl text-muted leading-relaxed">
              {t.about.bioBefore}
              {personalInfo.collegeUrl ? (
                <a
                  href={personalInfo.collegeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline decoration-border underline-offset-4 hover:decoration-primary transition-colors"
                >
                  {personalInfo.college}
                </a>
              ) : (
                <span className="text-foreground font-semibold">{personalInfo.college}</span>
              )}
              {t.about.bioAfter}
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              {t.about.facts.map((fact) => (
                <li key={fact} className="flex items-start gap-2.5 text-[15px] font-semibold text-foreground">
                  <Check size={18} className="text-primary mt-0.5 shrink-0" aria-hidden />
                  {fact}
                </li>
              ))}
            </ul>

            {/* Repère chronologique : suit le parcours pendant le défilement (grand écran) */}
            <div aria-hidden className="hidden lg:block pt-6 border-t border-border">
              <div className="relative h-[5.5rem] overflow-hidden">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.p
                    key={startYear(current.year)}
                    initial={{ y: "70%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-70%", opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 top-0 text-[5.5rem] leading-none font-bold tracking-tight tabular-nums text-foreground"
                  >
                    {startYear(current.year)}
                  </motion.p>
                </AnimatePresence>
              </div>
              <p className={clsx("mt-3 inline-flex items-center gap-2 text-sm font-semibold", typeStyle[current.type].text)}>
                <CurrentIcon size={16} />
                {t.about.types[current.type]}
                <span className="font-mono font-normal tabular-nums text-muted">{current.year}</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="text-xl font-bold tracking-tight text-foreground mb-6">{t.about.timelineEyebrow}</h3>

            {/* Parcours : un rail qui se remplit au défilement, une pastille par étape */}
            <ol>
              {timeline.map((item, i) => (
                <TimelineItem
                  key={`${item.year}-${i}`}
                  item={item}
                  index={i}
                  last={i === timeline.length - 1}
                  onReach={onReach}
                />
              ))}
            </ol>

            {/* Certificats : un aperçu cliquable par certificat (content/certificats) */}
            {certificates.length > 0 && (
              <div className="mt-12">
                <h3 className="text-xl font-bold tracking-tight text-foreground mb-4">{t.certificates.heading}</h3>
                <ul className={certificates.length > 1 ? "grid grid-cols-1 sm:grid-cols-2 gap-3" : "grid grid-cols-1 gap-3"}>
                  {certificates.map((c) => {
                    const text = certificateText(c, lang);
                    return (
                      <li key={c.slug}>
                        <Link
                          to={`/certificats/${c.slug}`}
                          className="group flex items-center gap-4 p-3 rounded-2xl border border-border bg-card hover:bg-card-strong transition-colors"
                        >
                          {c.previewUrl ? (
                            <img
                              src={c.previewUrl}
                              alt=""
                              loading="lazy"
                              className="w-24 sm:w-28 aspect-[1.414] object-cover rounded-lg border border-border shrink-0"
                            />
                          ) : (
                            <span className="grid place-items-center w-24 sm:w-28 aspect-[1.414] rounded-lg border border-border bg-background text-muted shrink-0">
                              <Award size={22} aria-hidden />
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block text-base font-semibold text-foreground leading-snug">{text.title}</span>
                            <span className="block mt-0.5 text-sm text-muted">{text.kind}</span>
                            <span className="block text-sm text-muted">
                              {c.issuer} · {formatPostDate(c.date, lang)}
                            </span>
                          </span>
                          <ArrowRight
                            size={18}
                            className="text-faint group-hover:text-foreground transition-colors shrink-0"
                            aria-hidden
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

/** Une étape du parcours. La pastille s'allume et le rail se remplit quand l'étape passe le milieu de l'écran. */
type TimelineItemProps = {
  item: TimelineEntry;
  index: number;
  last: boolean;
  onReach: (index: number, reached: boolean) => void;
};

const TimelineItem = ({ item, index, last, onReach }: TimelineItemProps) => {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress: reached } = useScroll({ target: ref, offset: ["start 72%", "start 56%"] });
  const { scrollYProgress: fill } = useScroll({ target: ref, offset: ["start 56%", "end 56%"] });
  useMotionValueEvent(reached, "change", (v) => onReach(index, v > 0.95));

  const { icon: Icon, text, node } = typeStyle[item.type];
  const hasMore = typeof item.more === "string";
  const story = getPost(item.story, lang);
  const cover = story ? resolvePostAsset(story.slug, story.cover) : undefined;
  const certificate = getCertificate(item.certificate);
  const typeLabel = t.about.types[item.type];

  return (
    <li ref={ref} className={clsx("relative grid grid-cols-[2.5rem_1fr] gap-x-4 sm:gap-x-5", !last && "pb-10")}>
      {/* Rail jusqu'à l'étape suivante */}
      {!last && (
        <span aria-hidden className="absolute left-5 top-11 bottom-1 w-0.5 -translate-x-1/2 rounded-full bg-border overflow-hidden">
          <motion.span
            style={{ scaleY: reduceMotion ? 1 : fill }}
            className="block h-full w-full origin-top bg-primary"
          />
        </span>
      )}

      {/* Pastille : neutre, puis aux couleurs du type une fois atteinte */}
      <span aria-hidden className="relative grid place-items-center w-10 h-10 rounded-full border border-border bg-card text-faint">
        <Icon size={18} />
        <motion.span
          style={{ opacity: reduceMotion ? 1 : reached }}
          className={clsx("absolute -inset-px grid place-items-center rounded-full border", node)}
        >
          <Icon size={18} />
        </motion.span>
      </span>

      <div className={clsx("min-w-0 pt-2.5", cover && "sm:grid sm:grid-cols-[1fr_9.5rem] sm:gap-5")}>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 text-sm leading-5">
            <span className="font-mono tabular-nums text-muted">{item.year}</span>
            <span aria-hidden className="text-faint">·</span>
            <span className={clsx("font-semibold", text)}>{typeLabel}</span>
          </p>
          <p className="mt-1.5 text-base md:text-lg font-semibold text-foreground leading-snug">{item.detail}</p>

          <AnimatePresence initial={false}>
            {open && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="text-muted text-base leading-relaxed overflow-hidden"
              >
                <span className="block pt-2">{item.more}</span>
              </motion.p>
            )}
          </AnimatePresence>

          {(hasMore || story || certificate || item.link) && (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5">
              {hasMore && (
                <button
                  type="button"
                  onClick={() => setOpen((v) => !v)}
                  aria-expanded={open}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4"
                >
                  {open ? <Minus size={15} aria-hidden /> : <Plus size={15} aria-hidden />}
                  {open ? t.about.showLess : t.about.readMore}
                </button>
              )}
              {story && (
                <Link
                  to={postPath(story.slug, lang)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 dark:text-amber-400 hover:underline underline-offset-4"
                >
                  <BookOpen size={15} aria-hidden />
                  {t.blog.readStory}
                </Link>
              )}
              {certificate && (
                <Link
                  to={`/certificats/${certificate.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:underline underline-offset-4"
                >
                  <Award size={15} aria-hidden />
                  {t.certificates.timelineLink}
                </Link>
              )}
              {item.link && (
                <a
                  href={item.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:underline underline-offset-4"
                >
                  <ArrowUpRight size={15} aria-hidden />
                  {item.link.label}
                </a>
              )}
            </div>
          )}
        </div>

        {/* Aperçu du projet raconté dans le récit (même lien que « Lire le récit ») */}
        {cover && story && (
          <Link
            to={postPath(story.slug, lang)}
            tabIndex={-1}
            aria-hidden
            className="hidden sm:block self-start mt-1 overflow-hidden rounded-xl border border-border bg-card"
          >
            <img
              src={cover}
              alt=""
              loading="lazy"
              className="block w-full aspect-[16/10] object-cover object-top transition-transform duration-500 ease-out hover:scale-[1.04]"
            />
          </Link>
        )}
      </div>
    </li>
  );
};

export default About;
