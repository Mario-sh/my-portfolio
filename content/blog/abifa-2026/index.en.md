---
title: "ABIFA Hackathon 2026: Azɔ̀, a services marketplace built for Benin"
excerpt: "Three days with team Shadow_404 to build Azɔ̀: a trilingual AI assistant (Fon, French, English), a talent ranking the AI doesn't decide, and an escrow payment released with an OTP code."
coverAlt: "Azɔ̀ home page: search for service providers and an assistant in Fon, French or English"
tags: [hackathon, ai, nextjs, supabase]
---

Three days to turn an idea into a product. From November 26 to 28, 2026, my team **Shadow_404** and I took part in the first edition of the **ABIFA Hackathon 2026**, organized by the CIIN ABIFA d'Agori (Centre for Innovation and Digital Inclusion) at the Bibliothèque Bénin Excellence – Fondation Vallet, in Zogbadjè (Abomey-Calavi).

The challenge: design and build a solution around artificial intelligence, innovation and entrepreneurship for young people. Our answer is called **Azɔ̀**.

![The hackathon hall](./photos/salle-vue-ensemble.jpg)
![Teams at work](./photos/salle-equipes.jpg)
![A conversation with a team](./photos/salle-echanges.jpg)

## Azɔ̀ in one sentence

A services marketplace in the spirit of Upwork or Fiverr, but built for the realities of Benin: a **talent**, whether a craftsperson or a digital professional, shows off their skills; a **client** describes what they need and finds the right person, in their own language.

Our tagline sums it up: *your talent, your work, in your language.*

- **Live demo**: [azo-abifa-2026.vercel.app](https://azo-abifa-2026.vercel.app/)
- **Source code**: [github.com/Mario-sh/azo-abifa-2026](https://github.com/Mario-sh/azo-abifa-2026)

![Azɔ̀'s home page during the hackathon](./photos/ecran-accueil.jpg)

## The four pillars

**1. Proof over diplomas.** On Azɔ̀, a talent isn't held back by not having a diploma. Their portfolio, their work, their clients' reviews and their verified jobs become the real proof of what they can do.

**2. Language inclusion through AI.** Clients can describe their needs to a conversational assistant in Fon, French or English, by typing or by voice. The goal: make finding a service provider accessible to people who are less comfortable with traditional platforms.

**3. Trust at the heart of every transaction.** Payment goes through escrow: the money is held when the order is placed and only released once the client approves the delivery, using an OTP code. It protects the client and the provider alike.

**4. A reputation you build over time.** Every approved job feeds the talent's *reliability passport*, which has three levels: Découverte (Discovery), Confirmé (Confirmed) and Pro.

## My role

I worked on the **frontend and backend**, and on **integrating the AI model** into the app. The application runs on Next.js and TypeScript, with Supabase (Postgres) for data.

![Sign-up: order a service, or offer your work](./photos/ecran-inscription.jpg)

## The AI understands and explains. It doesn't rank.

That rule shaped the assistant's whole architecture. When a client writes, for example, "A poster for my shop, 15,000 FCFA, for tomorrow", the request goes through three steps:

1. **Extraction**: the model turns the sentence into structured data (trade, city, budget, deadline) in strict JSON. It isn't allowed to make up a value: missing information stays empty, and if the model isn't confident enough, the assistant asks the client to rephrase.
2. **Ranking**: talents are ranked by a **deterministic formula**, with no call to the model at all. The same request always gives exactly the same order, which you can check live in front of a jury.
3. **Writing**: the model writes a short answer (60 words max), based only on the ranking results.

The ranking formula weighs five criteria:

| Criterion | Weight |
| --- | --- |
| Client rating | 0.35 |
| Price | 0.25 |
| Proximity | 0.20 |
| Availability | 0.10 |
| Experience | 0.10 |

Paid promotion only gives a small, capped bonus, and the promoted talent is always labeled "Sponsorisé" (Sponsored).

So the demo would never fall over, every call to the model has a **fallback**: if a key is missing, the provider is down or the quota runs out, the app switches to local rules instead of crashing. On a set of 30 reference requests, extraction reached **97.4% correct fields** with Groq, against a target of 85%.

## Fon, without cheating

Fon was at the heart of the project, and it's also where we set the strictest rule: **the AI never makes up a sentence in Fon**. Interface text in Fon has to be validated by a native speaker; until it is, the app shows French instead. In Fon, the assistant doesn't generate free text: it puts together sentences that have already been translated.

![Azɔ̀'s assistant, in Fon](./photos/ecran-assistant-fon.jpg)

For voice, dictation and read-aloud work in French and English directly in the browser. For Fon, we wrote a separate voice service (speech recognition and synthesis, in Python with FastAPI), but it wasn't deployed yet by the end of the three days. It's the natural next step for the project.

![The Python voice service, mid-development](./photos/ecran-code.jpg)

## Trust, down to the last franc

Payment is **simulated** for the demo, but all the mechanics are there:

- a job follows a strict flow (order, acceptance, escrow, delivery, approval) and only the planned steps are allowed;
- when the money goes into escrow, a **6-digit OTP code** is generated: the client releases the payment by entering it once the work has been received. The code is never stored in plain text and only allows 5 attempts;
- every money movement is recorded in a **ledger** that must always balance to zero.

On a 12,000 FCFA order, for example: the client pays 12,000, the talent receives 11,400, the platform keeps 600, and escrow goes back to 0.

## The outcome

We didn't win this edition. But we gained something valuable: we designed, built, tested and pitched a solution as a team, in a demanding environment.

Beyond the code, those three days put us in front of every dimension of a product: design, architecture, artificial intelligence, user experience, security, collaboration and decision-making under time pressure.

## What I took away

- **Give the AI a role you can verify.** Let it understand and explain, but keep the decision in a clear formula: that's what makes the result defensible.
- **Plan for failure from day one.** A fallback for every model call is what lets you present calmly in front of a jury.
- **Be honest about what works.** Better to show French than to make up a sentence in Fon.

Thanks to CIIN ABIFA d'Agori, the organizers, the mentors and the partners, and to the whole Shadow_404 team for the work we did together.

My certificate of participation is [on this page](/certificats/abifa-2026).

This hackathon is a milestone, not a finish line. Innovation starts with a real problem: it's up to us to keep building useful solutions.
