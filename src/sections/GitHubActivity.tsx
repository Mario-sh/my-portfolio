import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import buildContributions from "virtual:github-contributions";
import { CONTRIBUTIONS_API, isContributions } from "../../api/github-contributions";
import SectionHeading from "../components/SectionHeading";
import { useLanguage } from "../i18n/LanguageContext";

// Géométrie du graphe, en unités du viewBox (le SVG s'adapte à la largeur disponible).
const CELL = 10;
const GAP = 3;
const STEP = CELL + GAP;
const LEFT = 30; // colonne des jours de la semaine
const TOP = 18; // ligne des mois

// Niveaux 0 → 4 (même échelle que GitHub), teintés avec l'accent du site dans les deux thèmes.
const levelFill = [
  "var(--border)",
  "color-mix(in srgb, var(--primary) 35%, var(--card))",
  "color-mix(in srgb, var(--primary) 55%, var(--card))",
  "color-mix(in srgb, var(--primary) 78%, var(--card))",
  "var(--primary)",
];

/**
 * Graphe des contributions GitHub. Il s'affiche tout de suite avec les données du dernier build,
 * puis se met à jour avec celles de la fonction /api/github-contributions si elles sont plus
 * récentes (voir tools/github-plugin.ts et api/github-contributions.ts).
 */
const GitHubActivity = () => {
  const { t, lang } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);
  const locale = lang === "fr" ? "fr-FR" : "en-US";
  const [contributions, setContributions] = useState(buildContributions);

  useEffect(() => {
    const controller = new AbortController();
    fetch(CONTRIBUTIONS_API, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh: unknown) => {
        if (!isContributions(fresh)) return;
        setContributions((current) => (!current || fresh.fetchedAt > current.fetchedAt ? fresh : current));
      })
      // GitHub ou la fonction indisponible : on garde simplement les données du build.
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const layout = useMemo(() => {
    if (!contributions || contributions.days.length === 0) return null;
    const { days } = contributions;

    // Une colonne par semaine (dimanche en haut, comme sur GitHub).
    const pad = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    const cells = days.map((day, i) => ({ ...day, col: Math.floor((i + pad) / 7), row: (i + pad) % 7 }));
    const cols = cells[cells.length - 1].col + 1;

    const monthFmt = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
    const colMonth: number[] = [];
    for (const c of cells) colMonth[c.col] ??= Number(c.date.slice(5, 7));
    const months: { col: number; label: string }[] = [];
    colMonth.forEach((month, col) => {
      if (col === 0 || month === colMonth[col - 1] || col > cols - 3) return;
      if (months.length && col - months[months.length - 1].col < 3) return;
      months.push({ col, label: monthFmt.format(new Date(Date.UTC(2024, month - 1, 1))).replace(".", "") });
    });

    // Lundi, mercredi, vendredi (le 1er janvier 2024 est un lundi).
    const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
    const weekdays = [1, 3, 5].map((row) => ({
      row,
      label: weekdayFmt.format(new Date(Date.UTC(2024, 0, row))).replace(".", ""),
    }));

    const dayFmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const shortFmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

    const describe = (count: number, date: string) => {
      const formatted = dayFmt.format(toDate(date));
      if (count === 0) return t.github.dayNone.replace("{date}", formatted);
      if (count === 1) return t.github.dayOne.replace("{date}", formatted);
      return t.github.dayMany.replace("{n}", String(count)).replace("{date}", formatted);
    };

    const summary = t.github.total
      .replace("{n}", contributions.total.toLocaleString(locale))
      .replace("{from}", shortFmt.format(toDate(days[0].date)))
      .replace("{to}", shortFmt.format(toDate(days[days.length - 1].date)));

    return {
      cells: cells.map((c) => ({ ...c, label: describe(c.count, c.date) })),
      cols,
      months,
      weekdays,
      summary,
      width: LEFT + cols * STEP - GAP,
      height: TOP + 7 * STEP - GAP,
    };
  }, [contributions, locale, t]);

  // Sur mobile le graphe défile horizontalement : on montre d'abord les semaines les plus récentes.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [layout]);

  if (!contributions || !layout) return null;
  const profileUrl = `https://github.com/${contributions.user}`;

  return (
    <section id="github" className="relative z-10 pt-12 pb-10 md:pt-16 md:pb-12 scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        viewport={{ once: true, margin: "-80px" }}
        className="page"
      >
        <SectionHeading
          title={t.github.heading}
          subtitle={t.github.subheading}
          action={
            <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
              <Github size={15} aria-hidden />
              {t.github.viewProfile}
              <ArrowUpRight size={15} aria-hidden />
            </a>
          }
        />

        <div className="rounded-3xl border border-border bg-card p-5 md:p-6">
          <p className="text-base md:text-lg font-semibold text-foreground">{layout.summary}</p>

          <div ref={scrollRef} className="mt-5 overflow-x-auto pb-2">
            <svg
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              className="w-full min-w-[720px] text-muted"
              role="img"
              aria-label={layout.summary}
            >
              {layout.months.map((m) => (
                <text key={m.col} x={LEFT + m.col * STEP} y={10} fontSize={10} fill="currentColor">
                  {m.label}
                </text>
              ))}
              {layout.weekdays.map((d) => (
                <text key={d.row} x={0} y={TOP + d.row * STEP + CELL - 1} fontSize={10} fill="currentColor">
                  {d.label}
                </text>
              ))}
              {layout.cells.map((c) => (
                <rect
                  key={c.date}
                  x={LEFT + c.col * STEP}
                  y={TOP + c.row * STEP}
                  width={CELL}
                  height={CELL}
                  rx={2.5}
                  style={{ fill: levelFill[c.level] ?? levelFill[0] }}
                >
                  <title>{c.label}</title>
                </rect>
              ))}
            </svg>
          </div>

          <div className="mt-2 flex items-center justify-end gap-1.5 text-xs text-muted" aria-hidden>
            {t.github.less}
            {levelFill.map((fill) => (
              <span key={fill} className="w-3 h-3 rounded-[3px]" style={{ background: fill }} />
            ))}
            {t.github.more}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default GitHubActivity;
