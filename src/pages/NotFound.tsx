import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const NotFound = () => {
  const { t } = useLanguage();
  useDocumentTitle(`${t.notFound.title} — Mario Lokossou`);

  return (
    <section className="page relative z-10 min-h-[80svh] flex flex-col justify-center pt-28 pb-16">
      <h1 className="text-4xl sm:text-6xl font-black tracking-tighter text-foreground">{t.notFound.title}</h1>
      <p className="mt-4 text-lg text-muted max-w-md">{t.notFound.body}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/" className="btn btn-primary">
          {t.notFound.cta}
        </Link>
        <Link to="/projects" className="btn btn-secondary">
          {t.projects.allHeading}
        </Link>
      </div>
    </section>
  );
};

export default NotFound;
