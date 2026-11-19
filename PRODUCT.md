# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

People living with Crohn’s disease or ulcerative colitis. The app is for that group on purpose. People without Crohn’s or colitis are outside it.

They use it on their phone between clinic visits: to track the day, see what is still left, and get ready for the next visit.

## Product Purpose

FlareCare is a personal companion for that day-to-day tracking and clinic preparation. Success is a record the person can keep up, and a summary they can choose to share with their care team.

It does not give medical advice, diagnosis, or treatment, and it does not replace a clinician or a lawyer.

## Positioning

The category is Crohn’s and colitis, not a general health or symptom tracker. The same logs could be useful to other people, and that wider use is deliberately left out. The bet is a focused companion in a smaller category, not a broad wellness app.

What a neighbouring general tracker would not be is this: medicines, hydration, bowel movements, stoma or drain output, supply orders, a clinic card, questions for the doctor, and a visit summary, kept for someone living with Crohn’s or colitis.

## Operating Context

This record is the phone app in `apps/mobile` inside this folder. The older website in this repo, and the other FlareCare folders, are separate.

The person signs in, logs through the day, and prepares for clinic on their own phone. Reports, appointment summaries, and supply requests are shared only when they choose. Health and legal wording in the app is taken from named UK sources. Find a Toilet uses the GB Toilet Map.

Google Play is the store goal. An iPhone version is not decided.

## Capabilities and Constraints

Shipped in the phone app: email or Google sign-in, app lock, a first-open intro, Today (mood, meds, hydration, still to do), Track (symptoms, wellbeing, hydration, bowel, weight, fluid output, food and drink, missed medicines), history and an activity chart that counts logs rather than scoring health, Care (medicines, reminders, appointments, questions, summaries, reports, supplies), My IBD Card, and support pages (What is IBD?, nutrition, IBD at work). Going Out, Find a Toilet, and Latest News exist and are not on the main tabs.

Symptom questions are one shared log for everyone. Questions that change by IBD type are not built.

Store listing and in-app copy must match a personal companion, not a medical app. Health and legal claims ship only when a named UK source supports them.

## Brand Commitments

The name is FlareCare. Slate Sage is the locked palette, light and dark.

## Evidence on Hand

Product scope is written in `apps/mobile/FEATURES.md`. The About screen states that the app is for people living with IBD and that it does not provide medical advice, diagnosis, or treatment.

No testimonials, reviews, or market studies are on file. Do not invent them.

## Product Principles

- Stay with people who have Crohn’s or colitis.
- Help them track and prepare. Do not stand in for a clinician or a lawyer.
- Health and legal wording comes from named UK sources.
- Pass Google Play as a personal companion, not a medical app.
- Keep Slate Sage.
