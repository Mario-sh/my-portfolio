import { FileText, Globe, MapPin, Send } from "lucide-react";
import { motion } from "framer-motion";
import { personalInfo, contactItems, resume } from "../data/userData";
import { useLanguage } from "../i18n/LanguageContext";

// Réseaux avec un vrai lien (Discord n'a pas de profil public : il reste dans Contact).
const socials = contactItems.filter((item) => item.href);
const ease = [0.16, 1, 0.3, 1] as const;

const Hero = () => {
  const { t, lang } = useLanguage();

  return (
    <section
      id="home"
      className="page relative z-10 min-h-[88svh] flex flex-col md:flex-row items-start md:items-center justify-center gap-12 lg:gap-16 pt-28 pb-14 md:pt-32 md:pb-20 scroll-mt-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease }}
        className="flex-1 min-w-0 max-w-2xl"
      >
        {/* Sur mobile, la grande photo passerait sous la ligne de flottaison : petit portrait près du nom */}
        <picture className="md:hidden block mb-6">
          <source srcSet="/assets/avatar-face.webp" type="image/webp" />
          <img
            src="/assets/avatar-face.jpg"
            alt=""
            width={72}
            height={72}
            className="w-[72px] h-[72px] rounded-2xl object-cover border border-border"
          />
        </picture>

        <h1 className="font-black tracking-tighter leading-[0.92] text-foreground text-[clamp(2.75rem,min(8vw,12vh),6rem)]">
          {personalInfo.name}
        </h1>
        <p className="mt-4 text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight text-muted">{t.hero.role}</p>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={16} aria-hidden />
            {personalInfo.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe size={16} aria-hidden />
            {t.hero.remote}
          </span>
        </p>

        <p className="mt-5 text-base md:text-lg text-muted leading-relaxed max-w-xl">{t.hero.bio}</p>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="btn btn-primary"
          >
            {t.hero.ctaContact}
            <Send size={17} aria-hidden />
          </a>
          <a href={resume[lang]} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            <FileText size={17} aria-hidden />
            {t.hero.ctaResume}
          </a>

          <div className="flex items-center gap-1 sm:ml-2">
            {socials.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                title={item.label}
                className="grid place-items-center w-11 h-11 rounded-xl text-muted hover:text-foreground hover:bg-card-strong transition-colors"
              >
                <item.icon size={22} aria-hidden />
              </a>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Portrait recadré sur le visage : moins d'aplat noir, surtout en thème clair */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.9, ease }}
        className="hidden md:block shrink-0"
      >
        <picture>
          <source srcSet={personalInfo.avatarWebpUrl} type="image/webp" />
          <img
            src={personalInfo.avatarUrl}
            alt={`${personalInfo.name} (${personalInfo.fullName})`}
            width={800}
            height={800}
            className="w-[260px] lg:w-[330px] aspect-[4/5] object-cover object-[78%_50%] rounded-3xl border border-border shadow-[0_30px_60px_-30px_rgba(15,23,42,0.6)]"
          />
        </picture>
      </motion.div>
    </section>
  );
};

export default Hero;
