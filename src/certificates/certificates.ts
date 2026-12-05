import { PREVIEW_FILE, type CertificateMeta } from "./meta";

// Fiches des certificats (voir tools/certificates-plugin.ts et content/certificats/README.md).
const metaModules = import.meta.glob<CertificateMeta>("/content/certificats/*/index.md", {
  query: "?certificate",
  import: "default",
  eager: true,
});

// PDF et aperçus rangés dans le dossier de chaque certificat → URL finale.
const fileUrls = import.meta.glob<string>("/content/certificats/*/*.{pdf,PDF,jpg}", {
  query: "?url",
  import: "default",
  eager: true,
});

export type Certificate = CertificateMeta & { pdfUrl?: string; previewUrl?: string };

export const certificates: Certificate[] = Object.values(metaModules)
  .map((meta) => ({
    ...meta,
    pdfUrl: fileUrls[`/content/certificats/${meta.slug}/${meta.pdf}`],
    previewUrl: fileUrls[`/content/certificats/${meta.slug}/${PREVIEW_FILE}`],
  }))
  .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

export const getCertificate = (slug: string | undefined) => certificates.find((c) => c.slug === slug);

/** Textes du certificat dans la langue du site (l'anglais retombe sur le français s'il manque). */
export const certificateText = (c: Certificate, lang: "fr" | "en") => ({
  title: lang === "en" ? c.titleEn ?? c.title : c.title,
  kind: lang === "en" ? c.kindEn ?? c.kind : c.kind,
  description: lang === "en" ? c.descriptionEn ?? c.description : c.description,
});
