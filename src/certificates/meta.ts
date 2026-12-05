// Partagé entre le navigateur et le plugin Vite (tools/certificates-plugin.ts) : aucune dépendance,
// aucune API Node ni DOM ici.
import { parseFrontmatter } from "../blog/meta.ts";

export { parseFrontmatter };

export type CertificateMeta = {
  slug: string;
  /** Intitulé du certificat (français), ex. "Hackathon ABIFA 2026" */
  title: string;
  titleEn?: string;
  /** Nature du document, ex. "Certificat de participation" */
  kind: string;
  kindEn?: string;
  /** Qui l'a délivré */
  issuer: string;
  /** AAAA-MM-JJ : date de délivrance */
  date: string;
  description?: string;
  descriptionEn?: string;
  /** slug d'un article du blog qui raconte l'événement */
  story?: string;
  /** Nom du PDF dans le dossier, "certificat.pdf" par défaut */
  pdf: string;
  /** Dimensions de l'aperçu généré (ajoutées par le plugin) */
  previewSize?: { width: number; height: number };
};

/** Nom de l'aperçu généré à côté du PDF (voir tools/certificates-plugin.ts). */
export const PREVIEW_FILE = "apercu.jpg";

const asString = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const optional = (v: unknown) => asString(v) || undefined;

/** Transforme le frontmatter brut en fiche propre + liste des problèmes trouvés. */
export const normalizeCertificate = (
  slug: string,
  data: Record<string, unknown>
): { meta: CertificateMeta; warnings: string[] } => {
  const warnings: string[] = [];

  const title = asString(data.title);
  if (!title) warnings.push("le champ title est vide");

  let date = asString(data.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    warnings.push(`date invalide (« ${date} ») : écris-la au format AAAA-MM-JJ`);
    date = "1970-01-01";
  }

  const issuer = asString(data.issuer);
  if (!issuer) warnings.push("le champ issuer (qui a délivré le certificat) est vide");

  return {
    meta: {
      slug,
      title: title || slug,
      titleEn: optional(data.title_en),
      kind: asString(data.kind) || "Certificat",
      kindEn: optional(data.kind_en),
      issuer,
      date,
      description: optional(data.description),
      descriptionEn: optional(data.description_en),
      story: optional(data.story),
      pdf: (asString(data.pdf) || "certificat.pdf").replace(/^\.\//, ""),
    },
    warnings,
  };
};
