---
title: "ASIN × Luxdev Hackathon: AI for land regulation"
excerpt: "With team Les Mentats, an app that reads a land survey and checks whether a plot overlaps a dispute, a protected area or public land. I was on the frontend."
coverAlt: "Home page of the land regulation app built during the hackathon: an online land registry on a map of Benin"
tags: [hackathon, ai, react, fastapi]
---

In September 2025, I took part in the **AI hackathon organized by ASIN with Luxdev**, as part of team **Les Mentats**. The topic: land in Benin, and more specifically disputes, documents and information about plots.

I was a **frontend developer**. It was also my **very first hackathon**.

- **Live demo**: [les-mentats-luxdev-hackaton-ia-2025.vercel.app](https://les-mentats-luxdev-hackaton-ia-2025.vercel.app/)
- **Source code**: [on GitHub](https://github.com/elonmelonm/les_mentats-luxdev-hackaton-ia-2025)

![Day 1: the Epitech entrance](./photos/jour1-epitech.jpg)
![Day 1: teams at work](./photos/jour1-equipes.jpg)

*Images from the Hackathon IA video.*

## The problem

Before buying land or building on it, you need to know whether the plot is "clean": is it under dispute? Does it spill over onto public land, a protected area or a flood zone? Is there already a land title for it?

That information exists, but it's scattered and hard for an individual to cross-check. A mistake can be very costly, and that's often where disputes begin.

## What we built

An app that automatically analyzes whether a plot **overlaps** anything, in two ways:

1. **From an image**: the user uploads a photo or scan of their topographic survey. OCR extracts the coordinates of the plot's boundary markers.
2. **From coordinates**: the user enters the plot's points themselves (in UTM coordinates), adding or removing markers.

The plot is then cross-checked against **13 geographic layers**: disputes, existing plots and land titles (in progress, subdivided, reconstituted), restrictions, local and maritime public land, protected areas, wildlife areas, flood zones…

The result shows, layer by layer, whether there's an overlap, and what part of the plot is actually free. A **chatbot** then lets you ask questions about the analysis.

## My role: the frontend

The backend (FastAPI, OCR, geospatial processing) did the heavy lifting. I was on the frontend, in React with Vite, where the challenge was to make all of this usable by someone who is neither a surveyor nor a lawyer:

- **uploading the survey** by drag and drop, with checks on the file format and size;
- **entering coordinates**, with a check that the points actually fall in Benin;
- **displaying the results** layer by layer, with clear visual indicators for each overlap;
- **connecting to the API**: sending images and coordinates, handling errors and response times.

## My first hackathon

A really stressful experience, and just as rewarding. I kept these photos: here are a few memories from those days.

![Image from the hackathon](./photos/concentration.jpg)

![Speaking in front of the participants](./photos/salle-prise-de-parole.jpg)
![A presentation in front of the room](./photos/salle-presentation.jpg)
![Participants during a presentation](./photos/salle-public.jpg)
![The room following along on the big screen](./photos/salle-grand-ecran.jpg)

## What I took away

- **The frontend is the translation.** An analysis across 13 geographic layers is useless if the result can't be understood in a few seconds.
- **Validate as early as possible.** Checking a file or coordinates before sending them to the API avoids pointless round trips and confusing errors.
- **AI on a concrete problem.** Land is a very concrete issue in Benin: working on such a real problem is a different kind of motivation.
