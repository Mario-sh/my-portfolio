---
title: "Codex_ : faire tourner Python, C et PHP dans le navigateur, sans serveur"
date: 2026-12-05
category: writing
lang: fr
excerpt: "Codex_ est une plateforme open source pour apprendre à coder en écrivant du vrai code. Tout s'exécute dans le navigateur grâce à WebAssembly : voici comment, de input() à la base MySQL simulée."
cover: ./cover.jpg
coverAlt: "Page d'accueil de Codex_ : « Learn to code by doing », avec un éditeur de code C à droite"
tags: [webassembly, typescript, python, c, php, open-source]
draft: false
---

**Codex_** est une plateforme gratuite et open source pour apprendre à programmer en écrivant du vrai code, étape par étape : Python, C/C++ et PHP + MySQL. Pas de compte, rien à installer, et surtout **pas de serveur** : tout s'exécute dans le navigateur.

- **Le site** : [apprendre-codex.pages.dev](https://apprendre-codex.pages.dev)
- **Le code** : [github.com/Mario-sh/codex_](https://github.com/Mario-sh/codex_) (licence MIT)

Le projet est encore en construction, mais les trois parcours sont en ligne. Dans cet article, je raconte surtout comment ça marche sous le capot.

## L'idée : apprendre en programmant

On apprend à programmer en programmant, pas en lisant. Codex_ reprend la méthode de [futurecoder](https://futurecoder.io) et l'étend à d'autres langages :

- **des leçons courtes, découpées en étapes** : chaque étape explique une notion, puis demande de l'utiliser tout de suite ;
- **une vérification automatique** : le code est exécuté et testé dès qu'on clique sur « Exécuter », avec un message qui dit précisément ce qui ne va pas ;
- **des indices progressifs, jamais de solution toute faite** : en dernier recours, les lignes qu'il reste à écrire sont proposées dans le désordre, et c'est à l'élève de les remettre dans l'ordre ;
- **des solutions qui appartiennent à l'élève** : « Télécharger mes solutions » donne un dossier rangé par parcours et par chapitre, prêt à publier sur GitHub.

| Parcours | Pour qui | Au programme |
| --- | --- | --- |
| Python | Débutants complets | Les bases, puis listes, texte, dictionnaires, erreurs, fichiers, objets, mini-projets |
| C / C++ | Ceux qui veulent comprendre la machine | Compilation, mémoire, pointeurs, structures, allocation dynamique, un mini-projet par chapitre |
| PHP + MySQL | Futurs développeurs web | Formulaires, sessions, sécurité (XSS, injection SQL), PDO, application CRUD |

## Trois langages, zéro serveur

Le site est un ensemble de fichiers statiques (React 19, TypeScript, Vite), publié sur Cloudflare Pages. Chaque langage tourne dans le navigateur, dans son propre *Web Worker* pour ne jamais bloquer la page :

| Langage | Moteur |
| --- | --- |
| Python | [Pyodide](https://pyodide.org), l'interpréteur Python compilé en WebAssembly |
| C / C++ | [Clang (YoWASP)](https://yowasp.org) compile le programme en WebAssembly, puis [browser_wasi_shim](https://github.com/bjorn3/browser_wasi_shim) l'exécute |
| PHP | [php-wasm](https://github.com/WordPress/wordpress-playground) (PHP 8.4), avec un serveur et un navigateur simulés |

Un seul moteur par langage est gardé pour toute la visite : Python n'est téléchargé qu'une fois. Et les moteurs ne sont chargés qu'à l'ouverture d'une leçon ou de l'éditeur libre, pas sur la page d'accueil.

## Le vrai défi : attendre la saisie

Exécuter du code dans le navigateur, c'est la partie « facile ». Le problème arrive avec la première leçon un peu interactive :

```python
nombre = int(input("Un nombre ? "))
```

`input()` en Python, comme `scanf()` en C, **bloque** le programme jusqu'à ce que l'utilisateur tape quelque chose. Or en JavaScript, on ne bloque pas : tout est asynchrone.

La solution : un `SharedArrayBuffer`, une zone de mémoire partagée entre la page et le worker. Quand le programme a besoin d'une saisie, le worker prévient la page puis **s'endort** avec `Atomics.wait()`. Quand l'élève valide sa ligne dans la console, la page l'écrit dans la mémoire partagée et réveille le worker avec `Atomics.notify()`. Le principe, en simplifié :

```js
// Dans le worker : le programme demande une ligne
postMessage({ type: "demande-saisie" });
Atomics.wait(etat, 0, ATTENTE); // le worker dort ici…
const ligne = lireLigne(memoire); // …jusqu'à ce que la page écrive la réponse

// Dans la page : l'élève appuie sur Entrée
ecrireLigne(memoire, saisie);
Atomics.store(etat, 0, PRET);
Atomics.notify(etat, 0); // réveille le worker
```

Il y a un prix : `SharedArrayBuffer` n'existe que si la page est **isolée** (en-têtes `Cross-Origin-Opener-Policy` et `Cross-Origin-Embedder-Policy`). Sur Cloudflare Pages, un simple fichier `_headers` s'en charge. Sur un hébergeur qui ne permet pas de régler les en-têtes, un petit *service worker* les ajoute, au prix d'un rechargement à la première visite.

## Savoir arrêter un programme

Un débutant écrira forcément une boucle infinie. Il faut donc un bouton « Arrêter » qui marche vraiment, et chaque langage demande une stratégie différente :

- **Python** : la page écrit un signal d'interruption dans un second tampon partagé, et Python lève `KeyboardInterrupt`, comme un Ctrl+C. S'il ne répond pas au bout d'1,5 seconde, le worker est détruit puis recréé au lancement suivant.
- **C** : chaque exécution a son propre worker. Arrêter, c'est simplement le détruire.
- **PHP** : il ne peut pas être interrompu de l'intérieur. Au-delà de 6 secondes, le worker est remplacé sans bruit.

Côté C, un détail compte beaucoup pour l'apprentissage : le code est compilé **sans optimisation** (`-O0`), pour que les comportements indéfinis ne soient pas masqués par le compilateur. Et les plantages WebAssembly sont traduits en messages compréhensibles, en français.

## Une base MySQL… qui n'en est pas une

Le parcours PHP apprend à utiliser une base de données avec PDO, comme on le ferait avec XAMPP : hôte `localhost`, utilisateur `root`, mot de passe vide. Sauf qu'il n'y a pas de MySQL dans le navigateur.

Avant d'exécuter les fichiers de l'élève, `new PDO(` est remplacé par une classe qui simule MySQL **au-dessus de SQLite** : la syntaxe « façon MySQL » est traduite (`AUTO_INCREMENT`, `SHOW TABLES`, `DESCRIBE`…), et les erreurs reprennent les vrais codes MySQL. Les bases sont enregistrées dans IndexedDB, donc elles survivent à un rechargement, et un panneau façon phpMyAdmin permet de les consulter.

## Une leçon, c'est du code testé

Une leçon est un simple objet TypeScript : un texte, un code de départ, des indices, une solution et un **vérificateur** qui teste le comportement du programme.

```ts
{
  texte: `Écrivez un programme qui demande un nombre et affiche \`Pair\` s'il est pair, \`Impair\` sinon.`,
  codeDepart: "nombre = int(input('Un nombre ? '))\n",
  verifier: toutes(
    sansErreur(),
    scenarios([
      { entrees: ['4'], contient: ['Pair'], evite: ['Impair'] },
      { entrees: ['7'], contient: ['Impair'] },
    ]),
  ),
}
```

Le vérificateur relance le programme en coulisse avec plusieurs saisies : toute solution correcte est acceptée, et une réponse écrite « en dur » est refusée.

Et comme les leçons sont du code, elles se testent comme du code. Un banc d'essai rejoue toutes les étapes de tous les parcours et vérifie deux choses : la solution doit être acceptée, et le code de départ doit être refusé. Sinon, une étape se validerait sans que l'élève ait rien fait.

## La suite

Les prochaines étapes sont déjà notées dans la feuille de route du projet :

- le C++ (classes, références, bibliothèque standard) ;
- les spécialités Python : génie logiciel, IA, cybersécurité ;
- la connexion à GitHub, pour publier ses solutions et synchroniser sa progression.

## Ce que j'en retiens

- **Le navigateur est un vrai environnement d'exécution.** Avec WebAssembly, un interpréteur Python, un compilateur C et PHP tiennent dans un site statique, sans serveur à payer ni à maintenir.
- **Le plus dur n'est pas d'exécuter, c'est d'attendre.** Une simple saisie au clavier oblige à comprendre la mémoire partagée et l'isolation cross-origin.
- **Un contenu pédagogique mérite des tests.** Rejouer automatiquement chaque solution, c'est ce qui permet de modifier une leçon sans casser les autres.

Le projet est open source : une leçon à ajouter, une erreur à corriger ? Le [guide de contribution](https://github.com/Mario-sh/codex_/blob/main/CONTRIBUTING.md) explique comment faire.
