# Project rules: Savage Lifestyle Barber Shop

## What this app is
A mobile-first PWA for ONE barbershop in Accra, Ghana. Customers browse services and the gallery, book a time, pay with Paystack, and the barber gets a WhatsApp message. Prices are in Ghana cedis (GH₵).

## What it is not
Not a marketplace or multi-shop platform. No shop search, ratings, reviews, offers, loyalty points, chat, notifications or new payment or sign-in providers unless I ask.

## Stack
Next.js, Supabase (database and auth), Paystack, Google sign-in, Vercel. Do not replace any of these or upgrade major versions.

## Before you change anything
- Read the relevant files and the project documentation first. Do not guess table names, routes, environment variables or APIs. If you cannot find something, ask me.
- For anything bigger than a small fix, give me a short plan and wait.
- Do only what I asked. List other ideas at the end instead of building them.

## Protected: ask before touching
- Booking, payment, webhook, auth and WhatsApp logic
- Database schema, migrations and Row Level Security
- `.env` files, keys, deployment settings, dependencies

## Safety
- Never print, commit or expose secrets. Secret keys never use `NEXT_PUBLIC_`.
- Never run destructive database commands. Do not create test data in the live database.
- Use Paystack test keys. Never switch to live.
- Do not push to `main`, merge or deploy. Work on a branch.

## Design
- Use the shared design tokens. No one-off colors, spacing or radii.
- No emojis, glow effects, gradient blobs, marquees or invented content.
- Plain sentence-case copy, no em dashes.

## Done means
Lint, type check and build pass, and you tested the screen at 390px width. Say exactly what you changed and what you could not test. Never claim something works if you did not run it.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
