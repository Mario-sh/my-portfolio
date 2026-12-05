---
title: "TheSocialNetwork : recréer Facebook en PHP natif, à cinq"
date: 2026-07-08
category: writing
lang: fr
excerpt: "Notre examen final de PHP et AJAX : un réseau social complet, sans framework. Chef de projet, j'ai porté l'authentification et l'infrastructure. Sessions, sécurité, chat, connexion à la base : tout a été un défi."
cover: ./cover.jpg
coverAlt: "Fil d'actualité de TheSocialNetwork : une publication avec ses likes et ses commentaires"
tags: [php, mysql, ajax, securite]
draft: false
---

En juin et juillet 2026, pour l'examen final de notre cours de développement web, on a construit **TheSocialNetwork** : un réseau social inspiré de Facebook, en **PHP natif, JavaScript et MySQL**, sans framework. On était cinq, et j'étais **chef de projet**, chargé de **l'authentification, de l'infrastructure et des pages HTML**.

Honnêtement, tout a été dur. Mais quatre sujets nous ont demandé plus que les autres : les sessions, la sécurité, le chat et, plus inattendu, la connexion à la base de données.

- **Code source** : [github.com/Mario-sh/TheSocialNetwork](https://github.com/Mario-sh/TheSocialNetwork)

Le projet tourne en local (XAMPP) : il n'y a pas de démo en ligne. Les captures de cet article ont été faites sur le projet lancé en local, avec des comptes fictifs.

## Ce qu'on a construit

Côté utilisateur :

- **l'authentification** : inscription, connexion, mot de passe oublié avec un e-mail de réinitialisation ;
- **le fil d'actualité** : publications avec photo, likes, dislikes et commentaires, sans jamais recharger la page ;
- **les amis** : invitations envoyées, reçues, acceptées ou refusées ;
- **le profil**, avec sa photo ;
- **la messagerie**, entre amis.

Et un **back-office** avec deux rôles, administrateur et modérateur : un tableau de bord de statistiques, la gestion des utilisateurs et celle des publications.

![Le tableau de bord du back-office (données de démonstration)](./photos/back-office.jpg)

## Une API en PHP, des pages qui ne se rechargent jamais

Chaque action a son propre fichier PHP : `api/auth/login.php`, `api/posts/like.php`, `api/friends/send_request.php`… Chacun reçoit du JSON et renvoie du JSON. Les pages, elles, sont du HTML statique qui appelle ces fichiers avec `fetch`, à travers une fonction commune, `apiCall()`, qui ajoute automatiquement le jeton de connexion à chaque requête.

L'API est rangée par modules (authentification, publications, amis, profil, chat, administration), et ce découpage collait à l'équipe : chaque module avait son responsable et sa branche Git.

## Les sessions, sans session PHP

Comme les pages sont du HTML statique qui parle à une API, on n'utilise pas les sessions PHP classiques. On passe par un **jeton** :

1. à la connexion, le serveur génère un jeton aléatoire de 64 caractères (`bin2hex(random_bytes(32))`) et l'enregistre en base avec l'utilisateur ;
2. le navigateur le garde dans `sessionStorage` ;
3. chaque requête l'envoie dans l'en-tête `Authorization: Bearer …` ;
4. en haut de chaque fichier protégé, `auth_check.php` le vérifie et met l'utilisateur à disposition.

Le cœur de `auth_check.php` tient en une requête :

```php
$stmt = $pdo->prepare("
    SELECT id, nom, prenom, email, role, photo
    FROM utilisateurs
    WHERE token_auth = ?
    AND actif = 1
");
$stmt->execute([$token]);
$user_actuel = $stmt->fetch();

if (!$user_actuel) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Session expirée, reconnectez-vous']);
    exit;
}
```

Ce choix a des conséquences qu'il a fallu comprendre. La session s'arrête quand on ferme l'onglet, puisque `sessionStorage` disparaît avec lui. Chaque utilisateur n'a qu'un seul jeton : se connecter ailleurs remplace le précédent et déconnecte l'ancienne session. Et désactiver un compte coupe son accès immédiatement, puisque la vérification exige `actif = 1`.

![La page de connexion](./photos/connexion.jpg)

## La sécurité : penser à tous les cas

C'est la partie qui nous a le plus fait réfléchir : pour chaque formulaire, il fallait imaginer tout ce qu'on pouvait nous envoyer. Voici les cas qu'on a couverts :

- **Injections SQL** : aucune donnée envoyée n'est collée dans une requête, tout passe par des requêtes préparées PDO, avec l'émulation désactivée pour que la préparation se fasse vraiment côté MySQL.
- **Mots de passe** : hachés avec `password_hash()` (bcrypt), vérifiés avec `password_verify()`, jamais stockés en clair.
- **Connexion** : le même message, « Email ou mot de passe incorrect », que l'e-mail existe ou non. On ne révèle pas quels comptes existent.
- **Mot de passe oublié** : même logique, la réponse est toujours la même. Le lien de réinitialisation contient un jeton aléatoire, effacé dès qu'il a servi.
- **Méthodes HTTP** : les routes d'authentification refusent tout ce qui n'est pas un `POST`.
- **Secrets** : `config.php`, qui contient les identifiants, n'est jamais envoyé sur GitHub. Un `config.example.php` sert de modèle.

```php
// IMPORTANT : même si l'email n'existe pas on retourne success
// Pour ne pas révéler quels emails sont enregistrés
if (!$user) {
    echo json_encode([
        'success' => true,
        'message' => 'Si cet email existe, un lien de réinitialisation a été envoyé'
    ]);
    exit;
}
```

## Avec le recul, les cas qu'on a manqués

Penser à tous les cas, c'est justement ce qui est difficile. En relisant le projet quelques mois plus tard, j'en ai trouvé quatre qui manquaient. Je les ai corrigés depuis, dans [cette pull request](https://github.com/Mario-sh/TheSocialNetwork/pull/16) :

- **Le lien de réinitialisation** annonçait dans l'e-mail une validité d'une heure, mais rien ne la vérifiait côté serveur. Il expire maintenant vraiment, et il ne sert qu'une fois.
- **Les routes d'administration** vérifiaient qu'on était connecté, pas qu'on était administrateur ou modérateur. Le rôle est maintenant contrôlé côté serveur, sur chaque route : masquer un bouton dans l'interface ne suffit pas.
- **Le contenu envoyé par les utilisateurs** (posts, commentaires, messages, noms) était inséré dans la page sans être échappé : du HTML dans un message aurait été interprété comme du HTML. Tout est maintenant échappé avant d'être affiché.
- **Les jetons de connexion** n'expiraient jamais et étaient stockés tels quels en base. Ils expirent maintenant au bout de 24 h, et la base n'en garde que l'empreinte, comme pour un mot de passe.

Au passage, un bug empêchait d'ouvrir une conversation dans le chat : il est réglé aussi.

## Le chat : du temps réel… simulé

Le chat a été l'un des modules les plus lourds. Le principe : quand une conversation est ouverte, la page interroge le serveur **toutes les 3 secondes** (`setInterval`) pour récupérer les messages.

La liste des conversations, elle, repose sur une seule requête SQL : pour chaque ami accepté, elle remonte son dernier message, la date de ce message et le nombre de messages non lus, puis trie le tout du plus récent au plus ancien.

![La messagerie : la liste des conversations et une discussion ouverte (comptes fictifs)](./photos/chat.jpg)

Ça marche, mais ça a un coût : une conversation ouverte, c'est 20 requêtes par minute, et chacune renvoie l'historique complet. La prochaine étape serait de ne demander que les messages postérieurs au dernier reçu, puis de passer à un vrai temps réel, avec WebSockets ou Server-Sent Events.

## La connexion à la base : le piège qu'on n'avait pas vu venir

Sur le papier, c'est une dizaine de lignes. En pratique, ça nous a coûté très cher.

Chacun avait sa propre installation XAMPP, donc ses propres identifiants MySQL. La solution : un `config.php` personnel, jamais versionné, créé à partir d'un `config.example.php` commun. Il ouvre une seule connexion PDO, configurée pour lever des exceptions et renvoyer une erreur JSON propre si la base est injoignable, au lieu d'une page d'erreur PHP en plein milieu d'une réponse AJAX.

Restait la question des chemins. Les fichiers de l'API sont rangés dans des sous-dossiers, et `auth_check.php` doit charger la configuration d'où qu'on l'appelle. Le premier jour, il a changé de place plus d'une fois avant de trouver la bonne (l'historique Git en garde la trace), et il charge maintenant la configuration avec `__DIR__` pour ne plus dépendre du dossier d'appel.

## Travailler à cinq sur le même code

Pour ne pas se marcher dessus, on avait un guide Git écrit pour tout le groupe :

- `main` pour la version stable, à laquelle on ne touche pas directement ;
- `develop` pour intégrer ce qui marche ;
- une branche par module : `feature/auth`, `feature/posts`, `feature/friends-chat`, `feature/backoffice` ;
- l'intégration par pull requests.

## Ce que j'en retiens

- **Sans framework, on doit tout penser soi-même.** Sessions, routes, validation, erreurs : c'est la meilleure façon de comprendre ce qu'un framework comme Laravel ou Django fait à notre place.
- **La sécurité, c'est une liste de cas, pas une fonctionnalité.** Chaque formulaire pose les mêmes questions : qui a le droit, qu'est-ce qu'on peut m'envoyer, qu'est-ce que ma réponse révèle ?
- **Organiser le travail compte autant que le code.** Un module par personne, une branche par module : c'est ce qui nous a permis d'avancer à cinq en même temps.
