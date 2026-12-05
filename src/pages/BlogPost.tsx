import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Github, Link2, Linkedin } from "lucide-react";
import { getPost, getPosts, hasEnglish, loadPostBody, postPath, resolvePostAsset } from "../blog/posts";
import { renderPostMarkdown } from "../blog/markdown";
import { CategoryBadge, PostMetaLine } from "../components/blog/PostCard";
import Lightbox, { type LightboxImage } from "../components/blog/Lightbox";
import XIcon from "../components/XIcon";
import { personalInfo } from "../data/userData";
import { projectContent } from "../i18n/content";
import { useLanguage } from "../i18n/LanguageContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import NotFound from "./NotFound";

const BlogPost = () => {
  const { slug } = useParams();
  const { t, lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const { hash, pathname } = useLocation();

  // /en/blog/<slug> = version anglaise, /blog/<slug> = version originale.
  const urlLang = pathname.startsWith("/en/") ? "en" : "fr";
  const original = getPost(slug);
  const bilingual = !!original && hasEnglish(original.slug);
  const post = original && bilingual ? getPost(original.slug, urlLang) : original;

  // Arrivée sur un article traduit : la langue de l'adresse devient celle du site.
  // (Un article sans traduction ouvert en /en/… revient à son adresse normale.)
  useEffect(() => {
    if (!original) return;
    if (!bilingual) {
      if (urlLang === "en") navigate(`/blog/${original.slug}`, { replace: true });
      return;
    }
    if (lang !== urlLang) setLang(urlLang);
  }, [original?.slug, urlLang]);

  // Bouton FR/EN pressé sur un article traduit : on passe à l'adresse de l'autre version.
  const previousLang = useRef(lang);
  useEffect(() => {
    const toggled = previousLang.current !== lang;
    previousLang.current = lang;
    if (toggled && bilingual && original && lang !== urlLang) navigate(postPath(original.slug, lang), { replace: true });
  }, [lang]);

  const [body, setBody] = useState<string | null>(null);
  const [images, setImages] = useState<LightboxImage[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  useDocumentTitle(post ? `${post.title} — ${personalInfo.name}` : undefined);

  useEffect(() => {
    if (!post) return;
    let cancelled = false;
    setBody(null);
    loadPostBody(post.slug, post.lang).then((text) => {
      if (!cancelled) setBody(text);
    });
    return () => {
      cancelled = true;
    };
  }, [post?.slug, post?.lang]);

  const rendered = useMemo(
    () =>
      post && body !== null
        ? renderPostMarkdown(body, (src) => resolvePostAsset(post.slug, src), { copy: t.blog.copyCode })
        : null,
    [post, body, t.blog.copyCode]
  );

  // Liste des photos (couverture + article) pour la visionneuse, et ancre éventuelle dans l'URL.
  useEffect(() => {
    const root = articleRef.current;
    if (!root || !rendered) return;
    const imgs = Array.from(root.querySelectorAll<HTMLImageElement>("img[data-zoomable]"));
    setImages(
      imgs.map((img) => ({
        src: img.getAttribute("src") ?? "",
        alt: img.alt,
        caption: img.closest("figure")?.querySelector("figcaption")?.textContent ?? undefined,
      }))
    );
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [rendered]);

  if (!post) return <NotFound />;

  const cover = resolvePostAsset(post.slug, post.cover);
  const list = getPosts(lang);
  const index = list.findIndex((p) => p.slug === post.slug);
  const newer = index > 0 ? list[index - 1] : undefined;
  const older = index < list.length - 1 ? list[index + 1] : undefined;
  const project = projectContent[lang].find((p) => p.story === post.slug);
  const shareUrl = `${personalInfo.siteUrl}${postPath(post.slug, bilingual ? urlLang : "fr")}`;
  const toc = rendered?.headings.filter((h) => h.depth === 2) ?? [];

  const onArticleClick = async (e: MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;

    const copyButton = target.closest<HTMLButtonElement>("[data-copy-code]");
    if (copyButton) {
      const code = copyButton.closest(".post-code")?.querySelector("code")?.textContent ?? "";
      try {
        await navigator.clipboard.writeText(code);
        copyButton.textContent = t.blog.codeCopied;
        setTimeout(() => (copyButton.textContent = t.blog.copyCode), 1500);
      } catch {
        // presse-papiers indisponible (contexte non sécurisé) : rien à faire
      }
      return;
    }

    const img = target.closest<HTMLImageElement>("img[data-zoomable]");
    if (img && !img.closest("a")) {
      const all = Array.from(articleRef.current?.querySelectorAll("img[data-zoomable]") ?? []);
      setLightboxIndex(all.indexOf(img));
      return;
    }

    // Liens internes écrits dans l'article (/projects, /blog/…) : navigation sans recharger la page.
    const link = target.closest<HTMLAnchorElement>("a[href^='/']");
    if (link && !link.target && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      navigate(link.getAttribute("href")!);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      // presse-papiers indisponible
    }
  };

  const shareButton = "btn btn-secondary btn-sm";

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-24 relative z-10 text-foreground">
      <div className="mx-auto max-w-3xl xl:max-w-6xl xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,46rem)_minmax(0,1fr)] xl:gap-10">
        <div className="hidden xl:block" />

        <motion.article
          ref={articleRef}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          onClick={onArticleClick}
          lang={post.lang}
          className="min-w-0"
        >
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft size={16} aria-hidden /> {t.blog.backToBlog}
          </Link>

          <header className="mb-10">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <CategoryBadge category={post.category} />
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-[1.02] text-foreground">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-5 text-lg md:text-xl text-muted leading-relaxed font-medium">{post.excerpt}</p>
            )}
            <PostMetaLine post={post} className="mt-6" />
          </header>

          {cover && (
            <figure className="mb-12 -mx-4 sm:mx-0">
              <img
                src={cover}
                alt={post.coverAlt ?? ""}
                data-zoomable
                className="w-full max-h-[560px] object-cover sm:rounded-3xl border-y sm:border border-border bg-card-strong cursor-zoom-in"
              />
            </figure>
          )}

          {rendered ? (
            <div className="prose-blog" dangerouslySetInnerHTML={{ __html: rendered.html }} />
          ) : (
            <div className="space-y-4 animate-pulse" aria-label={t.blog.loading}>
              {[100, 92, 97, 80, 95, 60].map((w, i) => (
                <div key={i} className="h-4 rounded bg-card-strong" style={{ width: `${w}%` }} />
              ))}
            </div>
          )}

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-12">
              {post.tags.map((tag) => (
                <span key={tag} className="bg-card border border-border px-2.5 py-1 rounded-md font-mono text-xs text-muted">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {project && (
            <div className="mt-10 p-6 rounded-3xl border border-border bg-card">
              <h2 className="text-2xl font-bold text-foreground">
                <span className="block text-sm font-semibold text-muted mb-1">{t.blog.relatedProject}</span>
                {project.name}
              </h2>
              <p className="text-muted mt-2 leading-relaxed">{project.description}</p>
              <div className="flex flex-wrap items-center gap-2 mt-5">
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className={shareButton}>
                    <Github size={16} /> {t.projects.source}
                  </a>
                )}
                {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    {t.projects.liveDemo} <ArrowUpRight size={15} aria-hidden />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Partage */}
          <div className="mt-10 pt-8 border-t border-border flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-muted mr-2">{t.blog.share}</span>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={shareButton}
            >
              <Linkedin size={16} /> LinkedIn
            </a>
            <a
              href={`https://x.com/intent/post?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={shareButton}
            >
              <XIcon size={14} /> X
            </a>
            <button onClick={copyLink} className={shareButton}>
              {linkCopied ? <Check size={16} className="text-emerald-500" /> : <Link2 size={16} />}
              {linkCopied ? t.blog.linkCopied : t.blog.copyLink}
            </button>
          </div>

          {/* Navigation entre articles */}
          {(older || newer) && (
            <nav className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {older ? (
                <Link
                  to={postPath(older.slug, lang)}
                  className="group p-5 rounded-3xl border border-border bg-card hover:bg-card-strong transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
                    <ArrowLeft size={12} /> {t.blog.previous}
                  </span>
                  <p className="mt-2 font-bold text-foreground group-hover:text-primary transition-colors leading-snug">{older.title}</p>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {newer && (
                <Link
                  to={postPath(newer.slug, lang)}
                  className="group p-5 rounded-3xl border border-border bg-card hover:bg-card-strong transition-colors sm:text-right"
                >
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
                    {t.blog.next} <ArrowRight size={12} />
                  </span>
                  <p className="mt-2 font-bold text-foreground group-hover:text-primary transition-colors leading-snug">{newer.title}</p>
                </Link>
              )}
            </nav>
          )}
        </motion.article>

        {/* Sommaire (grands écrans, articles avec au moins 3 parties) */}
        <aside className="hidden xl:block">
          {toc.length >= 3 && (
            <nav className="sticky top-32 pl-4 border-l border-border">
              <p className="text-sm font-semibold text-foreground mb-3">{t.blog.onThisPage}</p>
              <ul className="space-y-2">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="text-sm text-muted hover:text-foreground transition-colors leading-snug block">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
      </div>

      <Lightbox images={images} index={lightboxIndex} onChange={setLightboxIndex} closeLabel={t.blog.close} />
    </div>
  );
};

export default BlogPost;
