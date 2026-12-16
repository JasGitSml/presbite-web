# PRESBITE

**A Bite Away From Class.**

PRESBITE is a campus food-ordering web application built for the President University community. It brings campus food stalls and student ordering into one place, with order tracking, account management, and a Bite Streak rewards feature.

## Features

- **Customer experience:** browse food categories and stalls, view menu items, manage a cart, place orders, and track order status.
- **Authentication:** sign up, log in, log out, and request password resets.
- **Profile & preferences:** manage personal details, favorites, payment preferences, notifications, and theme settings.
- **Bite Streak:** track completed orders, unlock milestone vouchers, and redeem eligible rewards.
- **Seller dashboard:** manage the assigned stall's operational view.
- **Admin dashboard:** view platform activity, manage accounts and roles, and review stalls.
- **Responsive interface:** Light Mode and Dark Mode, with motion effects and reduced-motion support.

## Tech Stack

- [Next.js](https://nextjs.org/) 16 (App Router)
- [React](https://react.dev/) 19
- TypeScript
- Tailwind CSS 4
- PostgreSQL through the `pg` driver (for hosted deployments)
- Node.js built-in SQLite (for local development when `DATABASE_URL` is not set)

## Requirements

- Node.js 24 or a compatible Node.js release that supports `node:sqlite`
- npm
- A PostgreSQL database for hosted deployment (the project supports a Supabase PostgreSQL connection)

## Getting Started

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/JasGitSml/presbite-web.git
   cd presbite-web
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure the database:

   - **Local development:** leave `DATABASE_URL` unset. The app uses a local SQLite database and seeds initial demo data automatically. The local database is stored under `.data/` and is excluded from Git.
   - **PostgreSQL / Supabase:** set `DATABASE_URL` to your PostgreSQL connection string. Before running the app, execute the SQL in [`supabase/schema.sql`](./supabase/schema.sql) in the database's SQL editor.

   Create a `.env` file in the project root only if you need environment variables. Example:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
   SUPABASE_URL="https://pbamumkgsrlynpeyefdx.supabase.co"
   SUPABASE_SERVICE_ROLE_KEY="your-server-side-service-role-key"
   ```

   Menu photos use a public `menu-images` Supabase Storage bucket, created automatically on the first upload. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the server environment; never prefix the service-role key with `NEXT_PUBLIC_` or commit it. Keep real credentials private. Do not commit `.env` files or expose database connection strings.

Seller access is granted by an administrator from **Admin → Users & sellers**, where the seller account must also be assigned a stall. Sellers sign in with the email already registered to their account; no special email suffix grants seller access. Once assigned, a successful login opens `/seller`; its overview reads stall, order, revenue, and menu totals from the configured database. Public signup does not grant seller access.

The seller dashboard can create, edit, hide, and delete menu items for the assigned stall, upload a JPEG, PNG, or WebP menu photo (up to 4 MB), open or close the stall to new orders, and advance orders from **Preparing** to **Ready for pickup** to **Completed**. Order and menu changes are limited to that seller's assigned stall. The dashboard checks for new orders every 10 seconds and shows an in-app alert; browser alerts are optional and require browser permission. Buyers can track order progress, but only sellers can change order status. Deleting a menu item keeps the item name and price snapshots in existing orders.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

Useful commands:

```bash
npm run dev    # Start the development server
npm run lint   # Run ESLint
npm run build  # Create a production build
npm run start  # Start the production server
```

## Continuous Integration

GitHub Actions runs the **Presbite CI** workflow on every push, pull request targeting `main`, and manual dispatch. It uses Node.js 24 and runs `npm ci`, ESLint, the TypeScript compiler, and a production build. The project does not currently define a test script.

To collect pipeline evidence, push the workflow to GitHub and wait for a successful run. Open **Actions → Presbite CI**, select that run, and capture the run summary with its commit, success status, and completed validation job. Save that screenshot as `CI_Pipeline_Evidence.png` or export it as a PDF; do not present local checks as a GitHub Actions run.

## Application Routes

| Route | Purpose |
|---|---|
| `/welcome` | Welcome and entry point for signed-out users |
| `/login` | Sign in |
| `/signup` | Create an account |
| `/forgot-password` | Password reset request |
| `/home` | Customer home page |
| `/categories` | Browse food categories |
| `/stalls` | Browse campus food stalls |
| `/stalls/[id]` | Stall details and menu |
| `/cart` | Shopping cart |
| `/checkout` | Checkout and order placement |
| `/orders` | Order history and tracking |
| `/orders/[id]` | Order details |
| `/streak` | Bite Streak progress and rewards |
| `/streak/redeem` | Redeem a Bite Streak voucher |
| `/profile` | Customer profile and preferences |
| `/seller` | Seller dashboard |
| `/admin` | Admin dashboard |
| `/admin/users` | Account and role management |
| `/admin/stalls` | Stall overview |

## Account Roles & Access

PRESBITE has three account roles enforced by server-side session and role checks:

- **`user`** — customer features such as browsing, cart, orders, profile, and Bite Streak.
- **`seller`** — seller dashboard at `/seller`, scoped to the stall assigned through `profiles.seller_stall_id`.
- **`admin`** — platform dashboard, user/role management, and stall overview.

Public sign-ups are assigned the `user` role. Users cannot grant themselves seller or admin access during registration. An administrator must assign elevated roles.

### Prepare the first administrator

After applying the database schema and creating the intended account, run the following in the Supabase SQL Editor. Replace the example email with the account that should become an administrator:

```sql
UPDATE public.profiles
SET role = 'admin', seller_stall_id = NULL
WHERE lower(email) = lower('admin@example.com');
```

### Assign seller access

Assign the seller role and an existing stall to the intended account:

```sql
UPDATE public.profiles
SET role = 'seller',
    seller_stall_id = (
      SELECT id
      FROM public.stalls
      WHERE name = 'Kantin Star'
      LIMIT 1
    )
WHERE lower(email) = lower('seller@example.com');
```

The admin panel can subsequently manage account roles and seller stall assignments. Do not rely on client-side navigation as an access-control boundary; authorization is checked on the server.

## Database Setup & Deployment

For a PostgreSQL/Supabase deployment:

1. Create or select a PostgreSQL database.
2. Run the complete [`supabase/schema.sql`](./supabase/schema.sql) script in the Supabase SQL Editor.
3. Set `DATABASE_URL` in the deployment environment to the database connection string.
4. Deploy the application using a platform that supports Next.js.
5. Verify sign-in, role-based access, ordering, and Bite Streak operations after deployment.

The application intentionally throws an error on Vercel if `DATABASE_URL` is missing. Local SQLite is intended for local development, not as the persistent database for a serverless production deployment.

For more information, see the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying).

## Motion & Accessibility

- Internal navigation uses the browser View Transitions API where supported, with a reduced-motion fallback.
- Food cards share a transition identity with their detail modal.
- Category filtering uses FLIP-style layout movement and animated card entry.
- Bite Streak progress uses a spring-like width transition.
- Respect the user's reduced-motion preference when animations are enabled.

## Project Structure

```text
app/          Next.js routes and API endpoints
components/   Reusable UI components
context/      Authentication, cart, orders, loyalty, theme, and toast state
 data/        Seed and demo data
lib/          Database access, authentication helpers, and utilities
prisma/       Prisma data-model reference
public/       Static assets
supabase/     PostgreSQL schema for Supabase
 types/       Shared TypeScript types
```

## Contributing

1. Create a branch for your changes.
2. Make and test your updates locally.
3. Run `npm run lint` and `npm run build` before submitting changes.
4. Open a pull request with a concise description of the changes.

## Links

- [Repository](https://github.com/JasGitSml/presbite-web)
- [Next.js Documentation](https://nextjs.org/docs)
