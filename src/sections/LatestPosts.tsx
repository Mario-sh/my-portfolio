import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getPosts } from "../blog/posts";
import PostCard from "../components/blog/PostCard";
import { useLanguage } from "../i18n/LanguageContext";
import SectionHeading from "../components/SectionHeading";

/** Aperçu des derniers articles sur la page d'accueil (masqué tant qu'aucun article n'est publié). */
const LatestPosts = () => {
  const { t, lang } = useLanguage();
  const latest = getPosts(lang).slice(0, 3);
  if (latest.length === 0) return null;

  return (
    <section id="blog" className="relative z-10 pt-12 pb-10 md:pt-16 md:pb-12 scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        viewport={{ once: true, margin: "-80px" }}
        className="page"
      >
        <SectionHeading title={t.blog.latestHeading} subtitle={t.blog.latestSubheading} />

        <div className={latest.length === 1 ? "" : latest.length === 2 ? "grid grid-cols-1 gap-4 md:grid-cols-2" : "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"}>
          {latest.map((post, i) => (
            <motion.div
              key={post.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
            >
              {/* un seul post : carte large (photo à gauche, texte à droite) */}
              <PostCard post={post} featured={latest.length === 1} />
            </motion.div>
          ))}
        </div>

        <div className="mt-8">
          <Link to="/blog" className="btn btn-secondary">
            {t.blog.viewAll}
            <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      </motion.div>
    </section>
  );
};

export default LatestPosts;
