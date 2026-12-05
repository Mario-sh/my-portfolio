---
title: "HACKBYIFRI 2026 : Academic Twins avec l'équipe Shadow-404"
date: 2026-02-25
category: aventure
lang: fr
excerpt: "Chef de projet d'une équipe de cinq étudiants de l'ESGIS : une plateforme de suivi académique en React et Django, avec une IA qui repère les étudiants en difficulté avant qu'il ne soit trop tard."
cover: ./cover.jpg
coverAlt: "Page de connexion d'Academic Twins, la plateforme de suivi académique réalisée pendant le hackathon"
tags: [hackathon, react, django, ia]
draft: false
---

En février 2026, j'ai participé au **HACKBYIFRI 2026** avec l'équipe **Shadow-404** : cinq étudiants de la filière Architecture Logicielle de l'ESGIS Bénin. J'en étais le **chef de projet**.

Le thème imposé : *« Intégration efficace du numérique dans l'apprentissage »*. Notre réponse s'appelle **Academic Twins**.

- **Démo en ligne** : [academictwins.vercel.app](https://academictwins.vercel.app/) (des comptes de test étudiant, professeur et administrateur sont pré-remplis sur la page de connexion)
- **Code source** : [github.com/Mario-sh/Shadow-404_HACKBYIFRI_2026](https://github.com/Mario-sh/Shadow-404_HACKBYIFRI_2026)
- **Vidéo de démo** : [sur Google Drive](https://drive.google.com/file/d/1UNWSdpm4J3nbN0Jvv6qXt4kg9RAV2Wk9/view?usp=drivesdk)

## Le problème

Dans les universités béninoises, les étudiants attendent souvent des semaines pour consulter leurs notes. Les enseignants gèrent tout sur Excel, et l'administration n'a aucune vue d'ensemble. Résultat : des étudiants en échec qu'on n'a pas vu venir.

Academic Twins centralise tout, le rend visible en temps réel, et ajoute une couche d'IA pour agir avant qu'il ne soit trop tard.

## Trois espaces, trois publics

**L'étudiant** a son tableau de bord : moyenne générale, classement dans la classe, courbe de progression sur le semestre. Il télécharge ses relevés en PDF ou CSV, reçoit une notification dès qu'une note est publiée, et s'appuie sur des recommandations d'exercices pour travailler en priorité ses points faibles.

**L'enseignant** saisit et valide les notes, importe ou exporte ses listes en Excel, et dispose d'un tableau de bord qui repère automatiquement les étudiants en difficulté. Il peut écrire directement à un étudiant ou à un groupe.

**L'administrateur** gère toute la plateforme : classes, filières, matières, comptes. Pour la première fois, il a une vue d'ensemble de l'établissement en temps réel, là où il n'avait avant que des tableurs dispersés.

## L'IA au service du suivi

Le moteur d'IA analyse les notes de chaque étudiant et détecte les matières sous la moyenne (moins de 10/20). Il calcule un **score de priorité** à partir de la note et du coefficient de la matière, puis génère des **recommandations d'exercices personnalisées**.

Côté enseignant, chaque étudiant identifié à risque déclenche une alerte : l'idée est de passer d'un constat en fin de semestre à une action pendant le semestre.

## La stack

| Couche | Technologie |
| --- | --- |
| Frontend | React + Vite, Tailwind CSS |
| Données côté client | React Query + Axios |
| Graphiques | Recharts |
| Backend | Django + Django REST Framework |
| Authentification | JWT (SimpleJWT), trois rôles |
| Base de données | MySQL |
| Temps réel | WebSockets |
| Hébergement | Vercel (frontend) + Render (API) |

Le frontend et le backend sont complètement découplés : l'application React parle à l'API Django en REST, et les notifications passent par WebSockets.

## Où on en était à la fin

Être chef de projet sur un hackathon, c'est surtout choisir ce qu'on termine. À la fin, l'authentification, l'espace administrateur, la base de données et les deux déploiements étaient terminés, et les espaces étudiant et enseignant presque complets.

Trois chantiers sont restés en cours : l'export PDF des bulletins, une application mobile en React Native et un chatbot IA.

## Ce que j'en retiens

- **Partir d'un vrai problème.** Des notes qui arrivent des semaines plus tard, c'est concret pour n'importe quel étudiant : c'est ce qui a donné du sens au projet.
- **Déployer tôt.** Avoir le frontend sur Vercel et l'API sur Render pendant le hackathon, c'est ce qui nous a permis de montrer une application qui tourne vraiment.
- **Arbitrer en équipe.** À cinq et en temps limité, il faut savoir ce qui sera prêt pour la démo et ce qui attendra.
