import { motion } from "framer-motion";
import clsx from "clsx";
import { Link, useSearchParams } from "react-router-dom";
import { getPosts, type PostCategory } from "../blog/posts";
import PostCard, { postCategoryStyle } from "../components/blog/PostCard";
import { useLanguage } from "../i18n/LanguageContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import SectionHeading from "../components/SectionHeading";
import { ArrowLeft, ArrowRight } from "lucide-react";

const CATEGORIES = Object.keys(postCategoryStyle) as PostCategory[];

const Blog = () => {
  const { t, lang } = useLanguage();
  const posts = getPosts(lang);
  const [searchParams, setSearchParams] = useSearchParams();
  useDocumentTitle(`${t.blog.heading} — Mario Lokossou`);

  const typeParam = searchParams.get("type");
  const active: "all" | PostCategory = CATEGORIES.includes(typeParam as PostCategory) ? (typeParam as PostCategory) : "all";
  const visible = posts.filter((p) => active === "all" || p.category === active);

  const setFilter = (value: "all" | PostCategory) => {
    setSearchParams(value === "all" ? {} : { type: value }, { replace: true });
  };

  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, posts.filter((p) => p.category === c).length]));

  return (
    <section className="relative z-10 pt-28 md:pt-36 pb-20">
      <div className="page">
        <SectionHeading as="h1" title={t.blog.heading} subtitle={t.blog.subheading} />

        {posts.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6" role="group">
            {(["all", ...CATEGORIES] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={active === value}
                className={clsx(
                  "h-9 px-4 rounded-lg border text-sm font-semibold transition-colors inline-flex items-center gap-2",
                  active === value
                    ? "bg-foreground text-background border-foreground"
                    : "bg-card text-muted border-border hover:text-foreground"
                )}
              >
                {value === "all" ? t.blog.filterAll : t.blog.categories[value]}
                <span className="opacity-60 tabular-nums">{value === "all" ? posts.length : counts[value]}</span>
              </button>
            ))}
          </div>
        )}

        {visible.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card px-6 py-12 md:py-16">
            <p className="text-lg text-foreground font-semibold">{t.blog.empty}</p>
            {/* En attendant les premiers posts, on renvoie vers ce qui existe déjà */}
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/projects" className="btn btn-secondary">
                {t.projects.allHeading}
                <ArrowRight size={17} aria-hidden />
              </Link>
              <Link to="/#contact" className="btn btn-secondary">
                {t.nav.contact}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visible.map((post, index) => (
              <motion.div
                key={post.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index, 6) * 0.06, duration: 0.45 }}
                className={clsx(index === 0 && "md:col-span-2")}
              >
                <PostCard post={post} featured={index === 0} />
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-12">
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={17} aria-hidden />
            {t.nav.backHome}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Blog;
