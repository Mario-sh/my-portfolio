# Ajouter un certificat

Un certificat = un dossier dans `content/certificats/`. Le nom du dossier devient l'adresse :
`content/certificats/abifa-2026/` → `mariolokossou.com/certificats/abifa-2026`.

```
content/certificats/
  mon-certificat/
    index.md          ← la fiche (ci-dessous)
    certificat.pdf    ← le PDF reçu
    apercu.jpg        ← créé tout seul à partir du PDF : ne pas y toucher
```

1. Crée le dossier (minuscules, chiffres et tirets : `hackathon-ifri-2027`).
2. Mets-y le PDF sous le nom `certificat.pdf` (ou indique son nom dans `pdf:`).
3. Écris `index.md` :

```md
---
title: "Hackathon ABIFA 2026"
title_en: "ABIFA 2026 Hackathon"            # facultatif
kind: "Certificat de participation"
kind_en: "Certificate of participation"     # facultatif
issuer: "CIIN ABIFA d'Agori"                # qui l'a délivré
date: 2026-11-30                            # date du certificat, AAAA-MM-JJ
story: abifa-2026                           # facultatif : l'article du blog qui raconte l'événement
pdf: certificat.pdf                         # facultatif si le fichier s'appelle certificat.pdf
description: "Une phrase sur ce que le certificat récompense."
description_en: "The same in English."      # facultatif
---
```

4. Lance `pnpm dev` (ou `pnpm build`) : l'image `apercu.jpg` est générée à partir de la première page
   du PDF. C'est elle qui s'affiche sur le site ; le PDF reste ouvrable et téléchargeable à côté.
5. Garde les trois fichiers dans git (`index.md`, le PDF et `apercu.jpg`).

Tu remplaces le PDF ? En dev, l'aperçu se refait tout seul. Sinon, supprime `apercu.jpg` avant le build.

Pour relier le certificat à une étape du parcours (page d'accueil, section « Qui suis-je ? »), ajoute
`certificate: "mon-certificat"` à l'étape correspondante dans `src/i18n/content.ts`.
