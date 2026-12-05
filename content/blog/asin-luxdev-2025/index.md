---
title: "Hackathon ASIN × Luxdev : une IA pour la régulation foncière"
date: 2025-09-26
category: aventure
lang: fr
excerpt: "Avec l'équipe Les Mentats, une application qui lit un levé topographique et vérifie si une parcelle empiète sur un litige, une zone protégée ou le domaine public. J'étais au frontend."
cover: ./cover.jpg
coverAlt: "Page d'accueil de l'application de régulation foncière réalisée pendant le hackathon : cadastre en ligne sur une carte du Bénin"
tags: [hackathon, ia, react, fastapi]
draft: false
---

En septembre 2025, j'ai participé au **hackathon IA organisé par l'ASIN avec Luxdev**, au sein de l'équipe **Les Mentats**. Le sujet : le foncier au Bénin, et plus précisément les litiges, les documents et l'information autour des parcelles.

J'y étais **développeur frontend**. C'était aussi mon **tout premier hackathon**.

- **Démo en ligne** : [les-mentats-luxdev-hackaton-ia-2025.vercel.app](https://les-mentats-luxdev-hackaton-ia-2025.vercel.app/)
- **Code source** : [sur GitHub](https://github.com/elonmelonm/les_mentats-luxdev-hackaton-ia-2025)

![Jour 1 : l'entrée d'Epitech](./photos/jour1-epitech.jpg)
![Jour 1 : les équipes au travail](./photos/jour1-equipes.jpg)

*Images tirées de la vidéo du Hackathon IA.*

## Le problème

Avant d'acheter un terrain ou de construire, il faut savoir si la parcelle est « propre » : est-ce qu'elle est en litige ? Est-ce qu'elle déborde sur le domaine public, une aire protégée ou une zone inondable ? Est-ce qu'un titre foncier existe déjà ?

Ces informations existent, mais elles sont dispersées et difficiles à croiser pour un particulier. Une erreur peut coûter très cher, et c'est souvent là que naissent les litiges.

## Ce qu'on a construit

Une application qui analyse automatiquement l'**empiètement** d'une parcelle, en deux façons de faire :

1. **À partir d'une image** : l'utilisateur dépose une photo ou un scan de son levé topographique. L'OCR en extrait les coordonnées des bornes de la parcelle.
2. **À partir de coordonnées** : l'utilisateur saisit lui-même les points de sa parcelle (en coordonnées UTM), en ajoutant ou supprimant des bornes.

La parcelle est ensuite croisée avec **13 couches géographiques** : litiges, parcelles et titres fonciers existants (en cours, démembrés, reconstitués), restrictions, domaine public local et maritime, aires protégées, aires d'intérêt faunistique, zones inondables…

Le résultat indique, couche par couche, s'il y a un empiètement, et ce qui reste réellement libre sur la parcelle. Un **chatbot** permet ensuite de poser des questions sur l'analyse.

## Mon rôle : le frontend

Le backend (FastAPI, OCR, traitement géospatial) faisait le travail lourd. J'étais côté frontend, en React avec Vite, où l'enjeu était de rendre tout ça utilisable par quelqu'un qui n'est ni géomètre ni juriste :

- le **dépôt du levé** par glisser-déposer, avec vérification du format et de la taille du fichier ;
- la **saisie des coordonnées**, avec un contrôle que les points tombent bien au Bénin ;
- l'**affichage des résultats** couche par couche, avec des indicateurs visuels clairs pour chaque empiètement ;
- le **branchement à l'API** : envoi des images et des coordonnées, gestion des erreurs et des délais de réponse.

## Mon premier hackathon

Une expérience vraiment stressante, et tout aussi enrichissante. J'ai gardé ces photos : voici quelques souvenirs de ces journées.

![Image du hackathon](./photos/concentration.jpg)

![Prise de parole devant les participants](./photos/salle-prise-de-parole.jpg)
![Une présentation devant la salle](./photos/salle-presentation.jpg)
![Les participants, pendant une présentation](./photos/salle-public.jpg)
![La salle suit les échanges sur grand écran](./photos/salle-grand-ecran.jpg)

## Ce que j'en retiens

- **Le frontend, c'est la traduction.** Une analyse sur 13 couches géographiques ne sert à rien si le résultat n'est pas compréhensible en quelques secondes.
- **Valider au plus tôt.** Vérifier un fichier ou des coordonnées avant de l'envoyer à l'API évite des allers-retours inutiles et des erreurs incompréhensibles.
- **L'IA sur un sujet concret.** Le foncier est un sujet très concret au Bénin : travailler sur un problème aussi réel donne une autre motivation.
