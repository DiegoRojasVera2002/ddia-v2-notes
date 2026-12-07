# DDIA v2 Notes: an interactive study platform for *Designing Data-Intensive Applications*

Chapter-by-chapter visual notes for the 2nd edition of Martin Kleppmann's *Designing
Data-Intensive Applications*: hand-drawn diagrams, plain-language analogies, quizzes, a personal
notebook and an Excalidraw whiteboard. Sign in with Google and your progress follows you.

🔗 **Live:** [ddia-v2-notes.vercel.app](https://ddia-v2-notes.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js%2016-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React%2019-61DAFB?logo=react&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![Excalidraw](https://img.shields.io/badge/Excalidraw-6965DB)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

## Why

DDIA is dense. I learn by drawing, so I turned my notes into something I (and my study group)
could actually revisit: every concept gets a one-line definition, an everyday analogy and a diagram.

> **OLTP vs OLAP.** OLTP is the shop cashier serving customers one at a time. OLAP is the accountant
> going through every receipt of the year.

## Features

- **One page per chapter** (`/capitulo/[n]`) with key takeaways, concepts, analogies and diagrams
- **Diagram DSL:** diagrams are written as data (`box`, `db`, `arr`, `note`…) and rendered with a
  hand-drawn look through Rough.js, so adding a figure is a few lines of code, not an image export
- **Quizzes** per chapter, with scores saved per user
- **Notebook** for your own notes and an **Excalidraw board** to sketch while you read
- **Google sign-in** with Supabase Auth; every table is protected by **row-level security**
  (each user only reads and writes their own rows)
- **Spanish / English** content, light and dark theme, in-app feedback form

## Architecture

```
Next.js 16 (App Router, React 19)  ──▶  Supabase
  /                 chapter index        Auth: Google OAuth (@supabase/ssr)
  /capitulo/[n]     notes · quiz         Postgres + RLS
  /login                                   quiz_scores · boards · notebook · feedback
        │
        ├─ dsl.js + diagram.jsx  → Rough.js hand-drawn diagrams
        └─ Board.jsx             → Excalidraw whiteboard (saved per user)
Deployed on Vercel
```

## Run locally

```bash
npm install
cat > .env.local <<'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
EOF
# create the tables: run supabase/schema.sql, notebook.sql, feedback.sql and grants.sql in the SQL editor
npm run dev
```

In Supabase, enable the Google provider and add your local and production URLs to the allowed
redirect URLs.

## Project structure

```
src/
├── app/            # routes: home, /capitulo/[n], /login
├── content/        # chapter notes (es + en) written with the diagram DSL
├── dsl.js          # tiny DSL for diagrams
├── diagram.jsx     # Rough.js renderer
├── Board.jsx       # Excalidraw whiteboard
├── notebook.jsx    # personal notes
├── auth.jsx        # Supabase Google sign-in
└── i18n.jsx, theme.jsx
supabase/           # SQL schema with RLS policies
```

---

Unofficial study notes written by [Diego Rojas](https://github.com/DiegoRojasVera2002). Not affiliated
with the book's author or O'Reilly. Buy the book, it's worth it.
