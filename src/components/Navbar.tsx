import { useState, useEffect, type MouseEvent } from "react";
import { Terminal, Code2, Sun, Moon, Languages, PenLine, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import clsx from "clsx";
import { posts } from "../blog/posts";
import type { Theme } from "../hooks/useTheme";
import { useActiveSection } from "../hooks/useActiveSection";
import { useLanguage } from "../i18n/LanguageContext";
import { personalInfo } from "../data/userData";

// Sections de l'accueil, dans l'ordre de la page.
const sections = ["projects", "about", "skills", "contact"] as const;
const sectionOrder = ["home", ...sections] as const;

type Props = {
  terminalMode: boolean;
  setTerminalMode: (v: boolean) => void;
  theme: Theme;
  toggleTheme: () => void;
};

const iconButton =
  "grid place-items-center w-10 h-10 rounded-xl border border-border bg-card text-muted hover:text-foreground hover:bg-card-strong transition-colors";

const Navbar = ({ terminalMode, setTerminalMode, theme, toggleTheme }: Props) => {
  const [scrolled, setScrolled] = useState(false);
  const { lang, toggleLanguage, t } = useLanguage();
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  const onBlog = pathname.startsWith("/blog");
  const active = useActiveSection(sectionOrder, onHome && !terminalMode);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Sur l'accueil : défilement doux vers la section. Ailleurs : retour à l'accueil sur l'ancre.
  const goToSection = (id: string) => (e: MouseEvent) => {
    if (!onHome) return;
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  if (terminalMode) {
    return (
      <nav className="fixed top-0 left-0 w-full z-50 mt-2">
        <div className="flex items-center justify-between px-3 py-2 bg-black text-green-400 border-b border-green-500/30">
          <span className="flex items-center gap-2 font-mono text-sm">
            <Terminal size={18} aria-hidden /> {personalInfo.alias.toLowerCase()}@portfolio
          </span>
          <button
            type="button"
            onClick={() => setTerminalMode(false)}
            className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-green-500/50 bg-green-500/10 font-mono text-sm hover:bg-green-500/20 transition-colors"
          >
            <X size={16} aria-hidden />
            {t.nav.exitTerminal}
          </button>
        </div>
      </nav>
    );
  }

  return (
    <nav className={clsx("fixed top-0 left-0 w-full z-50 transition-[padding] duration-300", scrolled ? "py-3" : "py-4")}>
      <div className="page">
        {/* Le fond déborde de 12 px de chaque côté : le contenu reste aligné sur le bord des sections */}
        <div
          className={clsx(
            "-mx-3 px-3 py-2.5 flex items-center justify-between gap-4 rounded-2xl border transition-colors duration-300",
            scrolled
              ? "bg-card border-border shadow-[0_10px_30px_-16px_rgba(15,23,42,0.4)]"
              : "bg-transparent border-transparent"
          )}
        >
          <Link to="/" className="flex items-center gap-2.5 shrink-0 rounded-xl" aria-label={t.nav.backHome}>
            <span className="grid place-items-center w-10 h-10 rounded-xl border border-border bg-card text-primary">
              <Code2 size={20} aria-hidden />
            </span>
            <span className="hidden sm:inline font-bold tracking-tight text-foreground">{personalInfo.name}</span>
          </Link>

          {/* Grand écran : les sections dans la barre (la barre du bas est réservée au mobile) */}
          <ul className="hidden lg:flex items-center gap-1">
            {sections.map((id) => (
              <li key={id}>
                <Link
                  to={`/#${id}`}
                  onClick={goToSection(id)}
                  aria-current={onHome && active === id ? "true" : undefined}
                  className={clsx(
                    "inline-flex items-center h-10 px-3.5 rounded-xl text-[15px] font-semibold transition-colors",
                    onHome && active === id ? "text-foreground bg-card-strong" : "text-muted hover:text-foreground"
                  )}
                >
                  {t.nav[id]}
                </Link>
              </li>
            ))}
            {posts.length > 0 && (
              <li>
                <Link
                  to="/blog"
                  aria-current={onBlog ? "page" : undefined}
                  className={clsx(
                    "inline-flex items-center h-10 px-3.5 rounded-xl text-[15px] font-semibold transition-colors",
                    onBlog ? "text-foreground bg-card-strong" : "text-muted hover:text-foreground"
                  )}
                >
                  {t.nav.blog}
                </Link>
              </li>
            )}
          </ul>

          <div className="flex items-center gap-2 shrink-0">
            {posts.length > 0 && (
              <Link
                to="/blog"
                aria-current={onBlog ? "page" : undefined}
                className={clsx(
                  "lg:hidden inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border text-sm font-semibold transition-colors",
                  onBlog ? "border-border bg-card-strong text-foreground" : "border-border bg-card text-muted hover:text-foreground"
                )}
              >
                <PenLine size={16} aria-hidden />
                {t.nav.blog}
              </Link>
            )}

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={t.nav.toggleLanguage}
              title={t.nav.toggleLanguage}
              className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-border bg-card text-muted hover:text-foreground hover:bg-card-strong transition-colors"
            >
              <Languages size={17} aria-hidden />
              <span className="text-sm font-semibold">
                <span className={lang === "fr" ? "text-foreground" : undefined}>FR</span>
                <span className="text-faint"> / </span>
                <span className={lang === "en" ? "text-foreground" : undefined}>EN</span>
              </span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? t.nav.themeToLight : t.nav.themeToDark}
              title={theme === "dark" ? t.nav.themeToLight : t.nav.themeToDark}
              className={iconButton}
            >
              {theme === "dark" ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
            </button>

            <button
              type="button"
              onClick={() => setTerminalMode(true)}
              aria-label={t.nav.toggleTerminal}
              title={t.nav.toggleTerminal}
              className={iconButton}
            >
              <Terminal size={18} aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
