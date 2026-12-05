import { motion } from "framer-motion";
import { ArrowUpRight, FileText, Mail } from "lucide-react";
import { contactItems, personalInfo, resume } from "../data/userData";
import { useLanguage } from "../i18n/LanguageContext";
import SectionHeading from "../components/SectionHeading";
import CopyButton from "../components/CopyButton";

const Contact = () => {
  const { t, lang } = useLanguage();
  const { email } = personalInfo;

  return (
    <section id="contact" className="relative z-10 pt-12 pb-16 md:pt-16 md:pb-20 scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        viewport={{ once: true, margin: "-80px" }}
        className="page"
      >
        <SectionHeading title={t.contact.heading} subtitle={t.contact.subheading} />

        <div className="flex flex-col gap-3">
          {/* L'email d'abord : visible, copiable, et le CV juste à côté */}
          <div className="rounded-3xl border border-border bg-card p-6 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-muted">{t.contact.emailLabel}</p>
              <a
                href={`mailto:${email}`}
                className="mt-1 block text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-foreground hover:text-primary transition-colors [overflow-wrap:anywhere]"
              >
                {email}
              </a>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <a href={`mailto:${email}`} className="btn btn-primary">
                <Mail size={17} aria-hidden />
                {t.contact.writeEmail}
              </a>
              <CopyButton value={email} label={t.contact.copy} copiedLabel={t.contact.copied} className="btn btn-secondary" />
              <a href={resume[lang]} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                <FileText size={17} aria-hidden />
                {t.contact.ctaResume}
              </a>
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {contactItems.map(({ icon: Icon, label, value, href }) => {
              const content = (
                <>
                  <span className="grid place-items-center w-11 h-11 rounded-xl border border-border bg-background text-muted shrink-0">
                    <Icon size={20} aria-hidden />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-xs font-semibold text-muted">{label}</span>
                    <span className="block text-base font-semibold text-foreground truncate">{value}</span>
                  </span>
                </>
              );

              return (
                <li key={label}>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 p-4 rounded-2xl border border-border bg-card hover:bg-card-strong transition-colors"
                    >
                      {content}
                      <ArrowUpRight size={18} className="text-faint group-hover:text-foreground transition-colors shrink-0" aria-hidden />
                    </a>
                  ) : (
                    // Discord n'a pas de profil public : on copie le pseudo
                    <div className="flex items-center gap-4 p-4 rounded-2xl border border-border bg-card">
                      {content}
                      <CopyButton
                        value={value}
                        label={t.contact.copy}
                        copiedLabel={t.contact.copied}
                        title={t.contact.copyHandle}
                        className="btn btn-secondary btn-sm shrink-0"
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </motion.div>
    </section>
  );
};

export default Contact;
