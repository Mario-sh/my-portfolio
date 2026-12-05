import { HomeIcon, UserRound, FolderKanban, Layers, Mail } from "lucide-react";
import clsx from "clsx";
import { useActiveSection } from "../hooks/useActiveSection";
import { useLanguage } from "../i18n/LanguageContext";

// Même ordre que la page d'accueil.
const navItems = [
  { id: "home", icon: HomeIcon },
  { id: "projects", icon: FolderKanban },
  { id: "about", icon: UserRound },
  { id: "skills", icon: Layers },
  { id: "contact", icon: Mail },
] as const;

const ids = navItems.map((item) => item.id);

/** Barre d'onglets du mobile (sur grand écran, les sections sont dans la barre du haut). */
const BottomNavBar = () => {
  const active = useActiveSection(ids);
  const { t } = useLanguage();

  return (
    <div className="lg:hidden fixed bottom-3 inset-x-3 z-50 flex justify-center pointer-events-none">
      <nav
        aria-label="Sections"
        className="w-full max-w-md bg-card border border-border rounded-2xl p-1.5 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.45)] pointer-events-auto"
      >
        <ul className="grid grid-cols-5 gap-1">
          {navItems.map(({ id, icon: Icon }) => {
            const isActive = id === active;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
                  }}
                  aria-current={isActive ? "true" : undefined}
                  className={clsx(
                    "flex flex-col items-center justify-center gap-1 h-14 rounded-xl text-xs font-semibold transition-colors",
                    isActive ? "text-primary bg-card-strong" : "text-muted hover:text-foreground"
                  )}
                >
                  <Icon size={20} strokeWidth={isActive ? 2.4 : 2} aria-hidden />
                  <span className="max-w-full truncate px-1">{t.nav[id]}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export default BottomNavBar;
