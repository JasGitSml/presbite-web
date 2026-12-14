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

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Role-based panels

PRESBITE supports three server-verified account roles:

- `user`: customer experience (`/home`, `/categories`, cart, orders, profile, Bite Streak)
- `seller`: stall dashboard (`/seller`), scoped to the stall assigned in `profiles.seller_stall_id`
- `admin`: platform dashboard (`/admin`), account/role management (`/admin/users`), and stall overview (`/admin/stalls`)

Run the updated `supabase/schema.sql` in the Supabase SQL Editor before deploying this version. It adds `profiles.role` (default `user`) and `profiles.seller_stall_id`. New public signups always receive the `user` role; they cannot request elevated access.

To grant the first administrator, update an existing profile from the Supabase SQL Editor (replace the email with the intended account):

```sql
UPDATE public.profiles
SET role = 'admin', seller_stall_id = NULL
WHERE lower(email) = lower('admin@example.com');
```

To grant seller access, assign the seller to an existing stall:

```sql
UPDATE public.profiles
SET role = 'seller',
    seller_stall_id = (SELECT id FROM public.stalls WHERE name = 'Kantin Star' LIMIT 1)
WHERE lower(email) = lower('seller@example.com');
```

The admin panel can subsequently change account roles and seller stall assignments. Server-rendered panel routes and privileged role-update APIs check the authenticated session and role; client-side navigation is not the security boundary.

## Motion system

- Internal navigation uses the browser View Transitions API where supported, with a reduced-motion fallback.
- Food cards share a transition identity with their detail modal.
- Category filtering uses FLIP-style layout movement and animated card entry.
- Bite Streak progress fills use a spring-like width morph.
