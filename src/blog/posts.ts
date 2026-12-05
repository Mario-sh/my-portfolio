import type { PostCategory, PostMeta } from "./meta";

export type { PostCategory, PostMeta };

// Métadonnées de tous les articles (légères) : le texte, lui, n'est chargé qu'à l'ouverture d'un article.
// En production, les brouillons arrivent ici à `null` (voir tools/blog-plugin.ts).
const metaModules = import.meta.glob<PostMeta | null>("/content/blog/*/index.md", {
  query: "?frontmatter",
  import: "default",
  eager: true,
});

const bodyLoaders = import.meta.glob<string>("/content/blog/*/index.md", {
  query: "?body",
  import: "default",
});

// Photos rangées dans le dossier de l'article (ou un sous-dossier) → URL finale.
const assetUrls = import.meta.glob<string>(
  "/content/blog/*/**/*.{jpg,jpeg,png,webp,gif,avif,svg,JPG,JPEG,PNG,WEBP,GIF,AVIF}",
  { query: "?url", import: "default", eager: true }
);

export const posts: PostMeta[] = Object.values(metaModules)
  .filter((m): m is PostMeta => m !== null && (import.meta.env.DEV || !m.draft))
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

export const getPost = (slug: string | undefined) => posts.find((p) => p.slug === slug);

export const loadPostBody = async (slug: string) => {
  const loader = bodyLoaders[`/content/blog/${slug}/index.md`];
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
