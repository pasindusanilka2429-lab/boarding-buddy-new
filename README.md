# Boarding Buddy — Next.js frontend

This folder contains the frontend migrated from Vite + React Router to Next.js App Router. Existing page components and styles are retained; route files are under `src/app`.

## Run locally

1. Install Node.js 20.9 or later.
2. Open a terminal in this folder.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open http://localhost:3000.

## Routes

- `/` — Student registration
- `/admin` — Admin dashboard
- `/admin/users` — User management
- `/admin/boarding-verification` — Boarding verification
- `/admin/complaints` — Complaints management
- `/admin/reviews` — Review moderation
- `/admin/analytics` — System analytics
- `/admin/recommendations` — Boarding recommendations
- `/admin/review-summaries` — AI review summarization
- `/admin/settings` — Admin settings

## Notes

- The interactive page components are Client Components (`"use client"`).
- Global CSS is imported once from `src/app/layout.jsx`.
- User and listing data shown in the current screens is sample/local state; connect the backend before treating actions or analytics as persistent/live.
