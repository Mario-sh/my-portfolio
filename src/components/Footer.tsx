import { ArrowUp } from "lucide-react";
import clsx from "clsx";
import { contactItems, personalInfo, resume } from "../data/userData";
import { useLanguage } from "../i18n/LanguageContext";

const links = contactItems.filter((item) => item.href);

/** Pied de page : les moyens de contact restent à portée, même en fin de page. */
const Footer = ({ withDock = false }: { withDock?: boolean }) => {
  const { t, lang } = useLanguage();

  return (
    <footer className={clsx("relative z-10 border-t border-border", withDock && "pb-24 lg:pb-0")}>
      <div className="page py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-muted">
        <p>
          © {new Date().getFullYear()} {personalInfo.name} · {personalInfo.location}
        </p>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <li>
            <a href={`mailto:${personalInfo.email}`} className="hover:text-foreground transition-colors">
              {personalInfo.email}
            </a>
          </li>
          <li>
            <a href={resume[lang]} target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
              {t.contact.ctaResume}
            </a>
          </li>
          {links.map((item) => (
            <li key={item.label}>
              <a href={item.href} target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            >
              {t.footer.backToTop}
              <ArrowUp size={14} aria-hidden />
            </button>
          </li>
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
