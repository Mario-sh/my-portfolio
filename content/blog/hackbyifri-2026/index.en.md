---
title: "HACKBYIFRI 2026: Academic Twins with team Shadow-404"
excerpt: "Project lead for a team of five ESGIS students: an academic tracking platform in React and Django, with an AI that spots struggling students before it's too late."
coverAlt: "Academic Twins login page, the academic tracking platform built during the hackathon"
tags: [hackathon, react, django, ai]
---

In February 2026, I took part in **HACKBYIFRI 2026** with team **Shadow-404**: five Software Architecture students from ESGIS Bénin. I was the **project lead**.

The theme: *"Effective integration of digital technology in learning"*. Our answer is called **Academic Twins**.

- **Live demo**: [academictwins.vercel.app](https://academictwins.vercel.app/) (test accounts for a student, a teacher and an administrator are pre-filled on the login page)
- **Source code**: [github.com/Mario-sh/Shadow-404_HACKBYIFRI_2026](https://github.com/Mario-sh/Shadow-404_HACKBYIFRI_2026)
- **Demo video**: [on Google Drive](https://drive.google.com/file/d/1UNWSdpm4J3nbN0Jvv6qXt4kg9RAV2Wk9/view?usp=drivesdk)

## The problem

In Beninese universities, students often wait weeks to see their grades. Teachers manage everything in Excel, and the administration has no overall view. The result: students failing without anyone seeing it coming.

Academic Twins brings everything together, makes it visible in real time, and adds a layer of AI to act before it's too late.

## Three spaces, three audiences

**Students** get their own dashboard: overall average, rank in the class, progress curve over the semester. They can download their transcripts as PDF or CSV, get a notification as soon as a grade is published, and rely on exercise recommendations to work on their weak spots first.

**Teachers** enter and validate grades, import or export their class lists in Excel, and have a dashboard that automatically flags struggling students. They can message a student or a group directly.

**Administrators** run the whole platform: classes, programs, subjects, accounts. For the first time, they have a real-time view of the whole institution, where before they only had scattered spreadsheets.

## AI in the service of student follow-up

The AI engine analyzes each student's grades and detects the subjects below the pass mark (under 10/20). It computes a **priority score** from the grade and the subject's weighting, then generates **personalized exercise recommendations**.

On the teacher side, every student flagged as at risk triggers an alert: the idea is to move from an end-of-semester observation to action during the semester.

## The stack

| Layer | Technology |
| --- | --- |
| Frontend | React + Vite, Tailwind CSS |
| Client-side data | React Query + Axios |
| Charts | Recharts |
| Backend | Django + Django REST Framework |
| Authentication | JWT (SimpleJWT), three roles |
| Database | MySQL |
| Real time | WebSockets |
| Hosting | Vercel (frontend) + Render (API) |

The frontend and backend are fully decoupled: the React app talks to the Django API over REST, and notifications go through WebSockets.

## Where we stood at the end

Leading a project at a hackathon is mostly about choosing what you finish. By the end, authentication, the admin space, the database and both deployments were done, and the student and teacher spaces were nearly complete.

Three pieces of work were still in progress: PDF export of report cards, a React Native mobile app and an AI chatbot.

## What I took away

- **Start from a real problem.** Grades that arrive weeks late are something any student can relate to: that's what gave the project its meaning.
- **Deploy early.** Having the frontend on Vercel and the API on Render during the hackathon is what let us show an app that actually runs.
- **Make trade-offs as a team.** With five people and limited time, you need to know what will be ready for the demo and what will have to wait.
