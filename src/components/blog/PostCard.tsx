import { Link } from "react-router-dom";
import { Compass, PenLine, Clock } from "lucide-react";
import clsx from "clsx";
import { formatPostDate, postPath, resolvePostAsset, type PostCategory, type PostMeta } from "../../blog/posts";
import { useLanguage } from "../../i18n/LanguageContext";

// Classes écrites en toutes lettres pour que Tailwind les détecte au build (même logique que Projects.tsx).
export const postCategoryStyle: Record<PostCategory, { icon: typeof Compass; badge: string }> = {
  aventure: {
    icon: Compass,
    badge: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25",
  },
  writing: {
    icon: PenLine,
    badge: "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/20",
  },
};

export const CategoryBadge = ({ category }: { category: PostCategory }) => {
  const { t } = useLanguage();
  const { icon: Icon, badge } = postCategoryStyle[category];
  return (
    <span className={clsx("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border", badge)}>
      <Icon size={13} aria-hidden />
      {t.blog.categories[category]}
    </span>
  );
};

export const PostMetaLine = ({ post, className }: { post: PostMeta; className?: string }) => {
  const { t, lang } = useLanguage();
  return (
    <div className={clsx("flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted", className)}>
      <time dateTime={post.date}>{formatPostDate(post.date, lang)}</time>
      <span className="inline-flex items-center gap-1">
        <Clock size={12} aria-hidden />
        {post.readingMinutes} {t.blog.minRead}
      </span>
      {post.lang !== lang && (
        <span title={t.blog.writtenIn[post.lang]} className="px-1.5 py-0.5 rounded border border-border font-semibold">
          {post.lang.toUpperCase()}
        </span>
      )}
      {post.draft && (
        <span className="px-1.5 py-0.5 rounded border border-dashed border-rose-500/50 text-rose-700 dark:text-rose-400 font-semibold">
          {t.blog.draft}
        </span>
      )}
    </div>
  );
};

const PostCard = ({ post, featured = false }: { post: PostMeta; featured?: boolean }) => {
  const cover = resolvePostAsset(post.slug, post.cover);

  return (
    <Link
      to={postPath(post.slug, post.lang)}
      className={clsx(
        "group rounded-3xl border border-border bg-card hover:bg-card-strong transition-colors duration-300 overflow-hidden flex flex-col h-full text-left",
        featured && cover && "md:grid md:grid-cols-[1.15fr_1fr]"
      )}
    >
      {cover && (
        <div className={clsx("relative overflow-hidden bg-card-strong", featured ? "aspect-[16/10] md:aspect-auto md:min-h-[320px]" : "aspect-[16/10]")}>
          <img
            src={cover}
            alt={post.coverAlt ?? ""}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        </div>
      )}

      <div className={clsx("flex flex-col flex-1", featured ? "p-6 md:p-8" : "p-5")}>
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <CategoryBadge category={post.category} />
        </div>
        <PostMetaLine post={post} className="mb-3" />

        <h3
          className={clsx(
            "font-bold text-foreground group-hover:text-primary transition-colors tracking-tight leading-tight",
            featured ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"
          )}
        >
          {post.title}
        </h3>

        {post.excerpt && (
          <p className={clsx("text-muted mt-3 leading-relaxed", featured ? "text-base md:text-lg line-clamp-4" : "text-base line-clamp-3")}>
            {post.excerpt}
          </p>
        )}

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-auto pt-5">
            {post.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="bg-background border border-border px-2 py-0.5 rounded-md font-mono text-xs text-muted">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
};

export default PostCard;
