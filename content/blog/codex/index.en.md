---
title: "Codex_: running Python, C and PHP in the browser, with no server"
excerpt: "Codex_ is an open source platform for learning to code by writing real code. Everything runs in the browser thanks to WebAssembly: here's how, from input() to the simulated MySQL database."
coverAlt: "Codex_ home page: “Learn to code by doing”, with a C code editor on the right"
---

**Codex_** is a free, open source platform for learning to program by writing real code, step by step: Python, C/C++ and PHP + MySQL. No account, nothing to install, and above all **no server**: everything runs in the browser.

- **The site**: [apprendre-codex.pages.dev](https://apprendre-codex.pages.dev)
- **The code**: [github.com/Mario-sh/codex_](https://github.com/Mario-sh/codex_) (MIT license)

The project is still under construction, but all three courses are online. The platform itself is in French; in this article, I mostly explain how it works under the hood.

## The idea: learn to program by programming

You learn to program by programming, not by reading. Codex_ takes the [futurecoder](https://futurecoder.io) method and extends it to other languages:

- **short lessons, split into steps**: each step explains a concept, then asks you to use it right away;
- **automatic checking**: the code is run and tested as soon as you click “Exécuter” (Run), with a message that says exactly what's wrong;
- **progressive hints, never a ready-made solution**: as a last resort, the lines left to write are offered in shuffled order, and it's up to the learner to put them back in order;
- **solutions that belong to the learner**: “Télécharger mes solutions” (Download my solutions) gives a folder organized by course and chapter, ready to publish on GitHub.

| Course | For whom | What it covers |
| --- | --- | --- |
| Python | Complete beginners | The basics, then lists, text, dictionaries, errors, files, objects, mini-projects |
| C / C++ | Those who want to understand the machine | Compilation, memory, pointers, structs, dynamic allocation, a mini-project per chapter |
| PHP + MySQL | Future web developers | Forms, sessions, security (XSS, SQL injection), PDO, a CRUD application |

## Three languages, zero servers

The site is a set of static files (React 19, TypeScript, Vite), published on Cloudflare Pages. Each language runs in the browser, in its own *Web Worker* so it never blocks the page:

| Language | Engine |
| --- | --- |
| Python | [Pyodide](https://pyodide.org), the Python interpreter compiled to WebAssembly |
| C / C++ | [Clang (YoWASP)](https://yowasp.org) compiles the program to WebAssembly, then [browser_wasi_shim](https://github.com/bjorn3/browser_wasi_shim) runs it |
| PHP | [php-wasm](https://github.com/WordPress/wordpress-playground) (PHP 8.4), with a simulated server and browser |

Only one engine per language is kept for the whole visit: Python is downloaded once. And engines are only loaded when you open a lesson or the free editor, not on the home page.

## The real challenge: waiting for input

Running code in the browser is the “easy” part. The problem shows up with the first slightly interactive lesson:

```python
number = int(input("A number? "))
```

`input()` in Python, like `scanf()` in C, **blocks** the program until the user types something. But in JavaScript, you don't block: everything is asynchronous.

The solution: a `SharedArrayBuffer`, a region of memory shared between the page and the worker. When the program needs input, the worker notifies the page and then **goes to sleep** with `Atomics.wait()`. When the learner submits their line in the console, the page writes it into the shared memory and wakes the worker up with `Atomics.notify()`. Here's the idea, simplified:

```js
// In the worker: the program asks for a line
postMessage({ type: "input-request" });
Atomics.wait(state, 0, WAITING); // the worker sleeps here…
const line = readLine(memory); // …until the page writes the answer

// In the page: the learner presses Enter
writeLine(memory, input);
Atomics.store(state, 0, READY);
Atomics.notify(state, 0); // wakes the worker up
```

There's a price: `SharedArrayBuffer` only exists if the page is **isolated** (`Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers). On Cloudflare Pages, a simple `_headers` file takes care of it. On a host that doesn't let you set headers, a small *service worker* adds them, at the cost of a reload on the first visit.

## Knowing how to stop a program

A beginner will inevitably write an infinite loop. So you need a “Stop” button that really works, and each language needs a different strategy:

- **Python**: the page writes an interrupt signal into a second shared buffer, and Python raises `KeyboardInterrupt`, like a Ctrl+C. If it doesn't respond within 1.5 seconds, the worker is destroyed and recreated on the next run.
- **C**: each run has its own worker. Stopping simply means destroying it.
- **PHP**: it can't be interrupted from the inside. After 6 seconds, the worker is quietly replaced.

On the C side, one detail matters a lot for learning: the code is compiled **without optimization** (`-O0`), so that undefined behavior isn't hidden by the compiler. And WebAssembly crashes are translated into messages learners can understand, in French.

## A MySQL database… that isn't one

The PHP course teaches how to use a database with PDO, just like you would with XAMPP: host `localhost`, user `root`, empty password. Except there's no MySQL in the browser.

Before the learner's files run, `new PDO(` is replaced with a class that simulates MySQL **on top of SQLite**: “MySQL-style” syntax is translated (`AUTO_INCREMENT`, `SHOW TABLES`, `DESCRIBE`…), and errors use the real MySQL error codes. Databases are saved in IndexedDB, so they survive a reload, and a phpMyAdmin-style panel lets you browse them.

## A lesson is tested code

A lesson is a plain TypeScript object: a text, starter code, hints, a solution and a **checker** that tests how the program behaves. Here's a real one (the platform's content and API are in French):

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

The lesson asks for a program that reads a number and prints `Pair` (even) or `Impair` (odd). The checker reruns the program behind the scenes with several inputs: any correct solution is accepted, and a hard-coded answer is rejected.

And because lessons are code, they can be tested like code. A test bench replays every step of every course and checks two things: the solution must be accepted, and the starter code must be rejected. Otherwise, a step could be passed without the learner doing anything.

## What's next

The next steps are already in the project's roadmap:

- C++ (classes, references, the standard library);
- Python specializations: software engineering, AI, cybersecurity;
- connecting to GitHub, to publish your solutions and sync your progress.

## What I took away

- **The browser is a real runtime.** With WebAssembly, a Python interpreter, a C compiler and PHP fit into a static site, with no server to pay for or maintain.
- **The hardest part isn't running code, it's waiting.** A simple keyboard input forces you to understand shared memory and cross-origin isolation.
- **Learning content deserves tests.** Automatically replaying every solution is what lets you change one lesson without breaking the others.

The project is open source: a lesson to add, a mistake to fix? The [contributing guide](https://github.com/Mario-sh/codex_/blob/main/CONTRIBUTING.md) explains how.
