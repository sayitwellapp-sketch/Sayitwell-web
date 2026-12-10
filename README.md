This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Importing the mobile prompt catalog

The prompt editor reads and writes to the mobile Supabase project (`APP_SUPABASE_URL` and `APP_SUPABASE_SERVICE_ROLE_KEY`). Before importing, apply [`supabase/mobile-migrations/20261209130000_prompt_catalog.sql`](./supabase/mobile-migrations/20261209130000_prompt_catalog.sql) to that project, then run:

```bash
node scripts/import-prototype-prompts.mjs --dry-run
node scripts/import-prototype-prompts.mjs
```

The checked-in export contains all 135 prototype prompts and their four sub-prompts. The app database remains the source of truth after import.

## Bootstrapping admin users

Supabase Auth users should be created through the Auth Admin API, not inserted into `auth.users` by a SQL migration. Admin roles are stored in Auth `app_metadata`; the app checks that role against the user's corresponding `public.profiles` row. The `bootstrap:admins` script creates or updates the configured Auth users and upserts those profile rows:

```powershell
$env:ADMIN_OWNER_EMAIL = "owner@example.com"
$env:ADMIN_OWNER_NAME = "Prince"
$env:ADMIN_ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_ADMIN_NAME = "Salam"
# Set passwords securely only when creating accounts that do not exist yet.
npm.cmd run bootstrap:admins
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for the intended Supabase project first. The script also reads `.env.local` for those project settings. Do not put passwords in migrations or committed files. Existing Auth users have their display-name and role metadata updated without changing their passwords. New profiles use the app defaults for settings such as timezone, appearance, and voice.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
