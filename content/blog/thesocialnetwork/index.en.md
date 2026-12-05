---
title: "TheSocialNetwork: rebuilding Facebook in plain PHP, as a team of five"
excerpt: "Our final exam in PHP and AJAX: a complete social network, with no framework. As project lead, I owned authentication and infrastructure. Sessions, security, chat, the database connection: all of it was a challenge."
coverAlt: "TheSocialNetwork news feed: a post with its likes and comments"
tags: [php, mysql, ajax, security]
---

In June and July 2026, for the final exam of our web development course, we built **TheSocialNetwork**: a social network inspired by Facebook, in **plain PHP, JavaScript and MySQL**, with no framework. There were five of us, and I was the **project lead**, in charge of **authentication, infrastructure and the HTML pages**.

Honestly, all of it was hard. But four topics demanded more than the rest: sessions, security, the chat and, less expected, the database connection.

- **Source code**: [github.com/Mario-sh/TheSocialNetwork](https://github.com/Mario-sh/TheSocialNetwork)

The project runs locally (XAMPP): there's no live demo. The screenshots in this article were taken from the project running locally, with fictional accounts. The app itself is in French.

## What we built

On the user side:

- **authentication**: sign-up, login, and a forgotten-password flow with a reset email;
- **the news feed**: posts with photos, likes, dislikes and comments, without ever reloading the page;
- **friends**: requests sent, received, accepted or declined;
- **the profile**, with a photo;
- **messaging** between friends.

And a **back office** with two roles, administrator and moderator: a statistics dashboard, user management and post management.

![The back-office dashboard (demo data)](./photos/back-office.jpg)

## A PHP API, and pages that never reload

Each action has its own PHP file: `api/auth/login.php`, `api/posts/like.php`, `api/friends/send_request.php`… Each one takes JSON in and sends JSON back. The pages are static HTML that call these files with `fetch`, through a shared `apiCall()` function that automatically adds the login token to every request.

The API is organized by module (authentication, posts, friends, profile, chat, administration), and that split matched the team: each module had its owner and its own Git branch.

## Sessions, without PHP sessions

Since the pages are static HTML talking to an API, we don't use classic PHP sessions. We use a **token** instead:

1. at login, the server generates a random 64-character token (`bin2hex(random_bytes(32))`) and saves it in the database with the user;
2. the browser keeps it in `sessionStorage`;
3. every request sends it in the `Authorization: Bearer …` header;
4. at the top of every protected file, `auth_check.php` checks it and makes the user available.

The core of `auth_check.php` is a single query:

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

That choice had consequences we had to understand. The session ends when you close the tab, since `sessionStorage` goes away with it. Each user has only one token: logging in somewhere else replaces it and logs the previous session out. And disabling an account cuts its access immediately, since the check requires `actif = 1` (active).

![The login page](./photos/connexion.jpg)

## Security: thinking through every case

This is the part that made us think the most: for every form, we had to imagine everything someone could send us. Here are the cases we covered:

- **SQL injection**: no submitted data is ever pasted into a query; everything goes through PDO prepared statements, with emulation turned off so the preparation really happens on the MySQL side.
- **Passwords**: hashed with `password_hash()` (bcrypt), checked with `password_verify()`, never stored in plain text.
- **Login**: the same message, "Email ou mot de passe incorrect" (wrong email or password), whether or not the email exists. We don't reveal which accounts exist.
- **Forgotten password**: same logic, the answer is always the same. The reset link contains a random token, erased as soon as it has been used.
- **HTTP methods**: the authentication routes reject anything that isn't a `POST`.
- **Secrets**: `config.php`, which holds the credentials, is never pushed to GitHub. A `config.example.php` serves as the template.

```php
// IMPORTANT: even if the email doesn't exist, we return success
// So we don't reveal which emails are registered
if (!$user) {
    echo json_encode([
        'success' => true,
        'message' => 'Si cet email existe, un lien de réinitialisation a été envoyé'
    ]);
    exit;
}
```

## Looking back: the cases we missed

Thinking through every case is exactly what makes it hard. Rereading the project a few months later, I found four that were missing. I've fixed them since, in [this pull request](https://github.com/Mario-sh/TheSocialNetwork/pull/16):

- **The reset link** said in the email that it was valid for one hour, but nothing checked that on the server. It now really expires, and it only works once.
- **The admin routes** checked that you were logged in, not that you were an administrator or moderator. The role is now checked on the server, on every route: hiding a button in the interface isn't enough.
- **User-submitted content** (posts, comments, messages, names) was inserted into the page without being escaped: HTML in a message would have been interpreted as HTML. Everything is now escaped before it's displayed.
- **Login tokens** never expired and were stored as-is in the database. They now expire after 24 hours, and the database only keeps their fingerprint, like a password.

Along the way, a bug was stopping conversations from opening in the chat: that's fixed too.

## The chat: real time… simulated

The chat was one of the heaviest modules. The idea: while a conversation is open, the page asks the server for messages **every 3 seconds** (`setInterval`).

The conversation list relies on a single SQL query: for each accepted friend, it fetches their last message, its date and the number of unread messages, then sorts everything from most recent to oldest.

![Messaging: the conversation list and an open discussion (fictional accounts)](./photos/chat.jpg)

It works, but it has a cost: one open conversation means 20 requests a minute, and each one returns the full history. The next step would be to only ask for messages newer than the last one received, then move to real real-time, with WebSockets or Server-Sent Events.

## The database connection: the trap we didn't see coming

On paper, it's about ten lines. In practice, it cost us dearly.

Everyone had their own XAMPP install, so their own MySQL credentials. The solution: a personal `config.php`, never committed, created from a shared `config.example.php`. It opens a single PDO connection, set up to throw exceptions and return a clean JSON error if the database can't be reached, instead of a PHP error page in the middle of an AJAX response.

Then there was the question of paths. The API files live in subfolders, and `auth_check.php` has to load the configuration wherever it's called from. On the first day, it moved more than once before finding the right spot (the Git history still shows it), and it now loads the configuration with `__DIR__` so it no longer depends on the calling folder.

## Five people on the same codebase

To avoid stepping on each other's toes, we had a Git guide written for the whole group:

- `main` for the stable version, never touched directly;
- `develop` to integrate what works;
- one branch per module: `feature/auth`, `feature/posts`, `feature/friends-chat`, `feature/backoffice`;
- integration through pull requests.

## What I took away

- **Without a framework, you have to think of everything yourself.** Sessions, routes, validation, errors: it's the best way to understand what a framework like Laravel or Django does for you.
- **Security is a list of cases, not a feature.** Every form raises the same questions: who's allowed, what can be sent to me, what does my answer reveal?
- **Organizing the work matters as much as the code.** One module per person, one branch per module: that's what let five of us move forward at the same time.
