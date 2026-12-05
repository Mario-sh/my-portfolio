import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

type Props = {
  value: string;
  label: string;
  copiedLabel: string;
  className?: string;
  /** texte lu par les lecteurs d'écran quand le libellé visible est trop court (ex. « Copier le pseudo ») */
  title?: string;
};

/** Copie une valeur (email, pseudo) dans le presse-papiers, avec confirmation visible. */
const CopyButton = ({ value, label, copiedLabel, className, title }: Props) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // navigateur sans accès au presse-papiers (page non sécurisée, ancien Safari)
      const field = document.createElement("textarea");
      field.value = value;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button type="button" onClick={copy} className={className} title={title} aria-label={title}>
      {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
};

export default CopyButton;
