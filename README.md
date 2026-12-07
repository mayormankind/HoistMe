# HoistMe

A no-code portfolio builder for businesses. Pick a template, edit it in place and publish a portfolio for your business without writing code.

This is the version 2 rebuild on branch `redesign/nextjs-supabase`. The old version 1 app was React 18, Vite 4, Chakra UI 2 and Firebase 10. It is replaced on this branch by Next.js, Tailwind CSS, shadcn/ui and Supabase. Main still has the old app until this rebuild is tested and approved.

## What it does

- Sign up with email and password, or sign in with Google
- Dashboard shows only your own portfolios
- Create a portfolio by picking Template 1 or Template 2 and choosing a slug
- Edit the business name, tagline, about, contact details, services and samples in the editor, with a live preview
- Upload a hero image, logo or sample image to Supabase Storage
- Publish a portfolio at `/p/your-business-slug` and unpublish it when needed
- Public pages show only published portfolios. Drafts and missing slugs show a 404 page

## Tech stack

- Next.js 15 with App Router and TypeScript
- Tailwind CSS 4
- shadcn/ui components on Radix UI
- Supabase PostgreSQL, Supabase Auth and Supabase Storage
- React Hook Form and Zod for editor forms
- Vercel for hosting

## Run it locally

You need Node.js 20 or higher and a Supabase project.

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local` with your Supabase project values. Never commit `.env.local`.

```bash
npm run dev
```

The app opens at `http://localhost:3000`.

Build it with:

```bash
npm run build
```

Check it with:

```bash
npm run lint
```

## Supabase setup

1. Create a Supabase project named HoistMe.
2. Run `supabase/migrations/0001_hoistme.sql` in the Supabase SQL editor. This creates the tables `profiles`, `templates`, `portfolios` and `portfolio_sections`, Row Level Security policies, the two seed templates and the Storage bucket policy for `portfolio-images`.
3. Create the Storage bucket `portfolio-images` as public, if the migration did not create it.
4. To seed the three Showcase sample portfolios, create a demo account first, then replace `DEMO_USER_ID` in `supabase/seed.sql` with that user id and run the file. The samples load at `/p/asoge-tailoring`, `/p/fola-the-tailor` and `/p/weavetheweevil`.
5. To turn on Google sign in, add the Google client id and secret in Supabase Auth and set the redirect URL to your Vercel preview and production URLs. Email sign in works without Google.
6. Add the environment variables to Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` for server use only.

## Project structure

```text
├── app/
│   ├── page.tsx                  # Landing page
│   ├── (auth)/                   # Login, signup and password reset
│   ├── auth/callback/route.ts    # Supabase auth callback
│   ├── dashboard/                # Portfolio list, create and editor
│   ├── p/[slug]/page.tsx         # Published portfolio
│   └── settings/page.tsx         # Display name and sign out
├── components/
│   ├── ui/                       # shadcn/ui style components
│   ├── templates/                # Template 1 and Template 2 renderers
│   ├── dashboard/                # Portfolio actions
│   └── editor/                   # Portfolio editor with live preview
├── lib/
│   ├── supabase/                 # Browser, server and middleware clients
│   ├── actions/                  # Auth and portfolio server actions
│   ├── validation.ts             # Zod schemas
│   ├── slug.ts                   # Slug rules
│   └── sample-portfolios.ts      # Showcase samples
├── supabase/
│   ├── migrations/0001_hoistme.sql
│   └── seed.sql                  # Showcase sample portfolios
├── public/
└── .env.example
```

## Things to know

- There is no Supabase project yet, so auth, saving and publishing have not been tested live. The build and lint pass, but the live check needs a real Supabase project with the migration run.
- Template switching after creation is allowed in the editor, but both templates use the same section data, so switching is safe in version 1.
- Version 1 does not have drag and drop reordering, custom colours per portfolio, custom domains, team members, analytics or payments.
- The old large images from version 1 are not carried over. New sample images should be small and optimised.
