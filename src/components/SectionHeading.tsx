import type { ReactNode } from "react";
import clsx from "clsx";

type Props = {
  title: ReactNode;
  subtitle?: ReactNode;
  /** h1 sur une page dédiée (/projects, /blog), h2 dans une section de l'accueil */
  as?: "h1" | "h2";
  /** bouton ou lien aligné à droite du titre sur grand écran */
  action?: ReactNode;
};

/** En-tête de section commun : aligné à gauche sur le bord du contenu, même échelle partout. */
const SectionHeading = ({ title, subtitle, as: Tag = "h2", action }: Props) => (
  <header className="mb-8 md:mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
    <div className="max-w-2xl">
      <Tag
        className={clsx(
          "font-black tracking-tighter text-foreground leading-[1.05]",
          Tag === "h1" ? "text-4xl md:text-6xl" : "text-3xl md:text-5xl"
        )}
      >
        {title}
      </Tag>
      {subtitle && <p className="mt-3 text-base md:text-lg text-muted leading-relaxed">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </header>
);

export default SectionHeading;
