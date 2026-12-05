import type { Lang } from "../i18n/translations";
import type { PostCategory, PostMeta } from "./meta";

export type { PostCategory, PostMeta };

// Métadonnées de tous les articles (légères) : le texte, lui, n'est chargé qu'à l'ouverture d'un article.
// En production, les brouillons arrivent ici à `null` (voir tools/blog-plugin.ts).
const originalMeta = import.meta.glob<PostMeta | null>("/content/blog/*/index.md", {
  query: "?frontmatter",
  import: "default",
  eager: true,
});

// Traductions anglaises : content/blog/<slug>/index.en.md, à côté de l'original.
const englishMeta = import.meta.glob<PostMeta | null>("/content/blog/*/index.en.md", {
  query: "?frontmatter",
  import: "default",
  eager: true,
});

const bodyLoaders = import.meta.glob<string>(["/content/blog/*/index.md", "/content/blog/*/index.en.md"], {
  query: "?body",
  import: "default",
});

// Photos rangées dans le dossier de l'article (ou un sous-dossier) → URL finale.
const assetUrls = import.meta.glob<string>(
  "/content/blog/*/**/*.{jpg,jpeg,png,webp,gif,avif,svg,JPG,JPEG,PNG,WEBP,GIF,AVIF}",
  { query: "?url", import: "default", eager: true }
);

const isPublished = (m: PostMeta | null): m is PostMeta => m !== null && (import.meta.env.DEV || !m.draft);

/** Tous les articles, dans leur langue d'origine, du plus récent au plus ancien. */
export const posts: PostMeta[] = Object.values(originalMeta)
  .filter(isPublished)
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

const english = new Map(
  Object.values(englishMeta)
    .filter(isPublished)
    .map((m) => [m.slug, m])
);

/** L'article existe-t-il aussi en anglais (fichier index.en.md) ? */
export const hasEnglish = (slug: string) => english.has(slug);

/** La version à afficher dans une langue : la traduction anglaise si elle existe, sinon l'original. */
const localize = (post: PostMeta, lang: Lang) => (lang === "en" ? english.get(post.slug) ?? post : post);

/** Les articles dans la langue du site (l'original quand il n'y a pas de traduction). */
export const getPosts = (lang: Lang) => posts.map((p) => localize(p, lang));

/** Un article, dans la langue demandée si elle existe ; sans langue, l'original. */
export const getPost = (slug: string | undefined, lang?: Lang) => {
  const post = posts.find((p) => p.slug === slug);
  return post && lang ? localize(post, lang) : post;
};

/** Adresse d'un article : /en/blog/<slug> pour sa version anglaise, /blog/<slug> sinon. */
export const postPath = (slug: string, lang: Lang) =>
  lang === "en" && english.has(slug) ? `/en/blog/${slug}` : `/blog/${slug}`;

/** Texte d'un article, dans la langue demandée si elle existe. */
export const loadPostBody = async (slug: string, lang: Lang) => {
  const file = lang === "en" && english.has(slug) ? "index.en.md" : "index.md";
  const loader = bodyLoaders[`/content/blog/${slug}/${file}`];
  return loader ? loader() : "";
};

/**
 * Résout un chemin d'image écrit dans un article ("./photo.jpg", "photos/pitch.jpg") vers son URL.
 * Les URL absolues (https://…) et les chemins du dossier public ("/assets/…") sont laissés tels quels.
 */
export const resolvePostAsset = (slug: string, src: string | undefined): string | undefined => {
  if (!src) return undefined;
  if (/^(https?:)?\/\//.test(src) || src.startsWith("/") || src.startsWith("data:")) return src;

  let rel = src;
  try {
    rel = decodeURI(src);
  } catch {
    // chemin non encodé : on le garde tel quel
  }
  rel = rel.replace(/^\.\//, "");
  return assetUrls[`/content/blog/${slug}/${rel}`];
};

export const formatPostDate = (date: string, lang: "fr" | "en") =>
  new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
