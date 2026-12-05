# Écrire un post

Un post = un dossier dans `content/blog/`. Le nom du dossier devient l'adresse :
`content/blog/hackbyifri-2026/` → `mariolokossou.com/blog/hackbyifri-2026`.

```
content/blog/
  mon-post/
    index.md        ← le texte
    cover.jpg       ← la photo de couverture (facultative)
    pitch.jpg       ← les autres photos, à côté du texte
    equipe.jpg
```

Nom de dossier : minuscules, chiffres et tirets, sans espace ni accent (`hackathon-ifri-2026`).

## L'en-tête

En haut de `index.md`, entre deux lignes `---` :

```md
---
title: "Mon titre"
date: 2026-05-12
category: aventure          # aventure ou writing
lang: fr                    # fr ou en
excerpt: "Une ou deux phrases. Elles s'affichent dans la liste et dans l'aperçu LinkedIn / X."
cover: ./cover.jpg          # facultatif
coverAlt: "Description de la photo de couverture"   # facultatif
tags: [hackathon, react, django]
draft: true                 # true = visible seulement en local ; false = publié
---
```

- `category: aventure` pour les récits (hackathons, missions, événements), `writing` pour les articles techniques.
- `draft: true` : le post n'apparaît qu'en local (`pnpm dev`), avec un badge « Brouillon ». Passe à `false` pour le publier.
- Après publication, si tu modifies le post, tu peux ajouter `updated: 2026-06-01`.

## La version anglaise (facultative)

Pour traduire un post, ajoute un fichier `index.en.md` à côté de `index.md` :

```
content/blog/mon-post/
  index.md        ← l'original, en français
  index.en.md     ← la traduction anglaise
  cover.jpg       ← les photos servent aux deux versions
```

Son en-tête n'a besoin que des textes à traduire, le reste (date, catégorie, couverture) vient de l'original :

```md
---
title: "My title"
excerpt: "One or two sentences, shown in the list and in the LinkedIn / X preview."
coverAlt: "Description of the cover photo"
tags: [hackathon, ai]          # facultatif : sinon, les tags de l'original
---
```

- La traduction est publiée à `mariolokossou.com/en/blog/mon-post`, avec son propre aperçu LinkedIn / X en anglais :
  c'est ce lien-là à partager avec un public anglophone.
- Quand le site est en anglais, la liste et les cartes affichent la traduction ; le bouton FR/EN passe d'une version à l'autre.
- `draft: true` dans `index.en.md` garde la traduction en local le temps de la finir ; un original en brouillon cache aussi sa traduction.
- Sans `index.en.md`, le post s'affiche en français sur le site anglais, avec une petite étiquette « FR ».

## Les photos

Mets les photos dans le dossier du post, puis :

```md
![Notre équipe au pitch final](./pitch.jpg)
```

Le texte entre crochets sert de légende (et de description pour les lecteurs d'écran).

**Galerie** : plusieurs images à la suite, sans ligne vide entre elles :

```md
![Le stand](./stand.jpg)
![L'équipe à 3 h du matin](./nuit.jpg)
![La remise des prix](./prix.jpg)
```

Les photos s'ouvrent en grand au clic, sur ordinateur comme sur téléphone.

Tu n'as pas besoin de réduire tes photos : à la publication, elles sont redimensionnées (1600 px max),
compressées, et leurs métadonnées sont supprimées, y compris la position GPS des photos de téléphone.
Les originaux dans ce dossier ne sont pas modifiés.

Attention :
- formats acceptés : **JPG, PNG, WebP** (pas de HEIC iPhone : exporte en JPG d'abord) ;
- pas d'espace dans les noms de fichiers (`photo-pitch.jpg`, pas `photo pitch.jpg`) ;
- le nom doit correspondre exactement, majuscules comprises (`IMG_1234.JPG` ≠ `img_1234.jpg`).

## Le texte

C'est du Markdown classique :

```md
## Un intertitre

Du texte avec du **gras**, de l'*italique*, un [lien](https://exemple.com)
et du `code` dans la phrase.

- une liste
- à puces

> Une citation

    ```python
    def hello():
        print("bloc de code coloré, avec bouton Copier")
    ```
```

(Sans les 4 espaces devant les ``` du bloc de code : ils servent juste à l'afficher ici.)

Langages colorés : python, javascript/js, typescript/ts, tsx, jsx, bash/shell, php, java, c, cpp,
sql, json, yaml, html, css, dockerfile.

## Relier un post à un projet ou au parcours

Dans `src/i18n/content.ts`, ajoute `story: "nom-du-dossier"` à un projet ou à une étape du parcours
(dans les deux langues). Un bouton « Lire le récit » apparaît alors sur la carte, et le post affiche le
projet lié en bas. C'est déjà fait pour `hackbyifri-2026` et `asin-luxdev-2025`.

## Voir et publier

```bash
pnpm dev          # puis http://localhost:5173/blog (brouillons compris)
pnpm build        # vérifie que tout passe et affiche les éventuelles erreurs d'en-tête
```

Pour publier : `draft: false`, commit, push. Le lien « Blog » apparaît dans la barre du haut et la
section « Derniers posts » sur l'accueil dès qu'au moins un post est publié.

Adresses directes : `/blog`, `/blog?type=aventure` (ou `/aventures`), `/blog?type=writing` (ou `/writing`).
