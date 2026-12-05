---
title: "Hackathon ABIFA 2026 : Azɔ̀, une marketplace de services pensée pour le Bénin"
date: 2026-11-28
category: aventure
lang: fr
excerpt: "Trois jours avec l'équipe Shadow_404 pour construire Azɔ̀ : un assistant IA trilingue (fon, français, anglais), un classement de talents que l'IA ne décide pas, et un paiement sous séquestre libéré par code OTP."
cover: ./cover.jpg
coverAlt: "Page d'accueil d'Azɔ̀ : recherche de prestataires et assistant en fon, français ou anglais"
tags: [hackathon, ia, nextjs, supabase]
draft: false
---

Trois jours pour transformer une idée en produit. Du 26 au 28 novembre 2026, j'ai participé avec mon équipe **Shadow_404** à la première édition du **Hackathon ABIFA 2026**, organisé par le Centre d'Innovation et d'Inclusion Numérique (CIIN) ABIFA d'Agori à la Bibliothèque Bénin Excellence – Fondation Vallet, à Zogbadjè (Abomey-Calavi).

Le défi : imaginer et développer une solution autour de l'intelligence artificielle, de l'innovation et de l'entrepreneuriat au service de la jeunesse. Notre réponse s'appelle **Azɔ̀**.

![La salle du hackathon](./photos/salle-vue-ensemble.jpg)
![Les équipes au travail](./photos/salle-equipes.jpg)
![Un échange avec une équipe](./photos/salle-echanges.jpg)

## Azɔ̀ en une phrase

Une marketplace de services, dans l'esprit d'Upwork ou de Fiverr, mais pensée pour les réalités du Bénin : un **talent**, artisan ou professionnel du numérique, y montre son savoir-faire ; un **client** y décrit son besoin et trouve la bonne personne, dans sa langue.

Notre slogan résume l'idée : *ton talent, ton travail, dans ta langue.*

- **Démo en ligne** : [azo-abifa-2026.vercel.app](https://azo-abifa-2026.vercel.app/)
- **Code source** : [github.com/Mario-sh/azo-abifa-2026](https://github.com/Mario-sh/azo-abifa-2026)

![La page d'accueil d'Azɔ̀ pendant le hackathon](./photos/ecran-accueil.jpg)

## Les quatre piliers

**1. La preuve plutôt que le diplôme.** Sur Azɔ̀, un talent n'est pas limité par l'absence d'un diplôme. Son portfolio, ses réalisations, les avis de ses clients et ses missions vérifiées deviennent les vraies preuves de son savoir-faire.

**2. L'inclusion linguistique grâce à l'IA.** Le client peut décrire son besoin à un assistant conversationnel en fon, en français ou en anglais, au clavier ou à la voix. L'objectif : rendre la recherche de prestataires accessible aux personnes moins à l'aise avec les plateformes classiques.

**3. La confiance au cœur des transactions.** Le paiement passe par un séquestre : l'argent est bloqué à la commande et n'est libéré qu'à la livraison validée par le client, grâce à un code OTP. Ça protège autant le client que le prestataire.

**4. Une réputation qui se construit.** Chaque mission validée alimente le *passeport de fiabilité* du talent, avec trois niveaux : Découverte, Confirmé et Pro.

## Mon rôle

J'ai travaillé côté **frontend et backend**, et sur **l'intégration du modèle d'IA** dans l'application. L'application tourne sur Next.js et TypeScript, avec Supabase (Postgres) pour les données.

![L'inscription : commander, ou proposer son travail](./photos/ecran-inscription.jpg)

## L'IA comprend et explique. Elle ne classe pas.

C'est la règle qui a structuré toute l'architecture de l'assistant. Quand un client écrit, par exemple, « Une affiche pour ma boutique, 15 000 FCFA, pour demain », la demande passe par trois étapes :

1. **Extraction** : le modèle transforme la phrase en données structurées (métier, ville, budget, délai), au format JSON strict. Il n'a pas le droit d'inventer une valeur : une information absente reste vide, et si le modèle n'est pas assez sûr de lui, l'assistant demande de reformuler.
2. **Classement** : les talents sont classés par une **formule déterministe**, sans aucun appel au modèle. La même demande donne toujours exactement le même ordre, ce qui se vérifie en direct devant un jury.
3. **Rédaction** : le modèle rédige une réponse courte (60 mots maximum), uniquement à partir des résultats du classement.

La formule de classement pondère cinq critères :

| Critère | Poids |
| --- | --- |
| Note des clients | 0,35 |
| Prix | 0,25 |
| Proximité | 0,20 |
| Disponibilité | 0,10 |
| Expérience | 0,10 |

Une mise en avant ne donne qu'un petit bonus plafonné, et le talent concerné est toujours affiché comme « Sponsorisé ».

Pour que la démo ne tombe jamais, chaque appel au modèle a un **plan de repli** : si une clé manque, si le fournisseur est en panne ou si le quota est épuisé, l'application bascule sur des règles locales au lieu de planter. Sur un jeu de 30 demandes de référence, l'extraction a atteint **97,4 % de champs corrects** avec Groq, pour un objectif fixé à 85 %.

## Le fon, sans tricher

Le fon était au cœur du projet, et c'est aussi là qu'on a posé la règle la plus stricte : **aucune phrase en fon n'est inventée par l'IA**. Les textes de l'interface en fon doivent être validés par un locuteur natif ; tant que ce n'est pas le cas, l'application affiche le français à la place. En fon, l'assistant ne génère pas de texte libre : il assemble des phrases déjà traduites.

![L'assistant d'Azɔ̀, en fon](./photos/ecran-assistant-fon.jpg)

Côté voix, la dictée et la lecture à voix haute fonctionnent en français et en anglais directement dans le navigateur. Pour le fon, nous avons écrit un service vocal séparé (reconnaissance et synthèse, en Python avec FastAPI), mais il n'était pas encore déployé à la fin des trois jours. C'est la suite logique du projet.

![Le service vocal en Python, en plein développement](./photos/ecran-code.jpg)

## La confiance, jusqu'au dernier franc

Le paiement est **simulé** pour la démo, mais toute la mécanique est là :

- une mission suit un parcours strict (commande, acceptation, séquestre, livraison, validation) et seules les étapes prévues sont autorisées ;
- à la mise sous séquestre, un **code OTP à 6 chiffres** est généré : c'est en le saisissant, une fois le travail reçu, que le client libère le paiement. Le code n'est jamais stocké en clair et n'accepte que 5 essais ;
- chaque mouvement d'argent est inscrit dans un **grand livre** qui doit toujours s'équilibrer à zéro.

Sur une commande de 12 000 FCFA, par exemple : le client débourse 12 000, le talent reçoit 11 400, la plateforme garde 600, et le séquestre revient à 0.

## Le résultat

Nous n'avons pas remporté cette édition. Mais nous avons gagné quelque chose de précieux : avoir imaginé, construit, testé et présenté une solution en équipe, dans un environnement exigeant.

Au-delà du code, ces trois jours nous ont confrontés à toutes les dimensions d'un produit : conception, architecture, intelligence artificielle, expérience utilisateur, sécurité, collaboration et prise de décision sous contrainte de temps.

## Ce que j'en retiens

- **Donner à l'IA un rôle qu'on peut vérifier.** La laisser comprendre et expliquer, mais garder la décision dans une formule claire : c'est ce qui rend le résultat défendable.
- **Prévoir la panne dès le départ.** Un plan de repli pour chaque appel au modèle, c'est ce qui permet de présenter sereinement devant un jury.
- **Être honnête sur ce qui marche.** Mieux vaut afficher le français que d'inventer une phrase en fon.

Merci au CIIN ABIFA d'Agori, aux organisateurs, aux mentors et aux partenaires, et à toute l'équipe Shadow_404 pour le travail accompli.

Mon certificat de participation est [à voir sur cette page](/certificats/abifa-2026).

Cette participation marque une étape, pas une finalité. L'innovation commence par un problème réel : à nous de continuer à construire des solutions utiles.
