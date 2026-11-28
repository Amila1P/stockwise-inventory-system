# StockWise: Inventory Management System

A web-based inventory management system built with Next.js. Staff sign in,
browse stock and add items. Administrators can also delete items.

- **Live URL:** https://stockwise-inventory-system-theta.vercel.app/
- **Repository:** https://github.com/Amila1P/stockwise-inventory-system

## Features

- Public landing page, with a link to the Dashboard for logged-in users
- Login and logout using JWT stored in HTTP-only cookies
- Two roles, `user` and `admin`, checked on the server
- Dashboard: total items, total stock, low-stock items, recently added items,
  and the logged-in user's name and role
- Inventory list, item detail page (dynamic route) and add-item form
- Admin-only delete, enforced inside the Server Action
- Route protection with `middleware.ts`
- Server-side validation of all form input
- Loading skeleton, custom 404 pages and an error page
- Responsive design with Tailwind CSS (table on desktop, cards on phones)

**Bonus features**

- Real-time search (debounced, as you type), category filter, low-stock filter
  and sorting on the inventory page, using URL query parameters
- Toast notifications (Sonner) for the delete confirmation and for add and
  delete results

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, `jose` (JWT),
`bcryptjs` (password hashing), `sonner` (toasts) and Node's `fs` module for
file storage.

## Getting started

Requires Node.js 20.9 or newer.

1. Clone the repository and install dependencies:

   ```bash
   git clone <your-repo-url>
   cd stockwise-inventory-system
   npm install
   ```

2. Create `.env.local` from the example file:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell: `Copy-Item .env.example .env.local`

3. Set the variables described below. Generate a secret with:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000

## Environment variables

Names only. Real values are never committed.

| Variable       | Purpose                                                                                              |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `JWT_SECRET`   | Secret key used to sign and verify login tokens                                                      |
| `SESSION_DAYS` | How many days a login lasts (default 7)                                                              |
| `DATA_DIR`     | Optional. Folder where `inventory.json` is stored. Defaults to `./data` locally and `/tmp` on Vercel |

`.env.local` is excluded from Git through `.gitignore`. `.env.example` lists
the variable names. Local development needs only `JWT_SECRET` and
`SESSION_DAYS`.

## How roles are assigned

There is no public registration. Accounts live in `data/users.json`. Each
account has a `role` field (`user` or `admin`) and a bcrypt password hash. At
login, the role is placed inside the signed JWT, and the server reads it with
`getSession()`. To add an account or change a role, edit `data/users.json` and
create a password hash with:

```bash
node -e "console.log(require('bcryptjs').hashSync('YourPassword', 10))"
```

Test account credentials are supplied in the course submission portal, not in
this repository.

## Permissions

| Action                                          | Visitor | User | Admin |
| ----------------------------------------------- | ------- | ---- | ----- |
| View landing page                               | Yes     | Yes  | Yes   |
| Log in                                          | Yes     | n/a  | n/a   |
| View dashboard, inventory list and item details | No      | Yes  | Yes   |
| Add an item                                     | No      | Yes  | Yes   |
| Delete an item                                  | No      | No   | Yes   |

Deletion is enforced **inside the Server Action** (`deleteItemAction`). It
reads the role from the signed session and rejects non-admins. Hiding the
Delete button is only a convenience for the interface.

## Security notes

- Passwords are hashed with bcrypt. Plain passwords are never stored.
- The session is a signed JWT (HS256) in an HTTP-only, `sameSite=lax` cookie,
  which is `secure` in production.
- `middleware.ts` verifies the token signature. It does not only check that a
  cookie exists.
- Server Actions check the session and role again, because requests can reach
  them without passing through a page.
- The login error message is the same for a wrong email and a wrong password.
- All form input is validated on the server, and URL search parameters are
  validated before use.

## Project structure

```
app/
  layout.tsx              shared layout and navigation
  page.tsx                landing page
  login/                  login page, login and logout actions
  dashboard/page.tsx      dashboard
  inventory/
    page.tsx              inventory list with search, filter and sort
    new/page.tsx          add-item form
    [id]/page.tsx         item view (dynamic route)
    [id]/not-found.tsx    item not found page
    actions.ts            Server Actions: add and delete
  loading.tsx, error.tsx, not-found.tsx
components/               Navbar, DeleteButton, InventoryFilters, FlashToast
lib/
  session.ts              JWT sign and verify (jose only)
  auth.ts                 cookie and session helpers
  users.ts                reads users.json
  inventory.ts            file read and write functions (fs)
  inventory-query.ts      search, filter and sort logic
data/
  inventory.json          seed inventory data
  users.json              stored users
middleware.ts             route protection
```

## Data storage

Inventory data is read from and written to `data/inventory.json` with Node's
`fs` module (`lib/inventory.ts`), kept separate from the UI. IDs come from
`crypto.randomUUID()`. A missing file returns an empty list, and read and write
errors are handled and logged. The storage folder can be changed with
`DATA_DIR`.

Limitation: writes are not locked, so two simultaneous writes could overwrite
each other. This is acceptable for a small team. A database with transactions
would remove the limitation.

## Deployment notes

Deployed on Vercel at https://stockwise-inventory-system-theta.vercel.app/ . The environment variables
`JWT_SECRET`, `SESSION_DAYS` and `DATA_DIR` are set in the Vercel project
settings. `JWT_SECRET` in production is a different value from the one I use
locally. Pushing to the `main` branch redeploys automatically.

**File storage on Vercel.** Vercel's file system is read-only and not
persistent, so the app cannot write to `./data` in production. I chose to
write to the temporary directory: `DATA_DIR` is set to `/tmp`, and on first use
the seed data from `data/inventory.json` is copied there. All reads and writes
then use that copy.

**Limitations of this approach.** `/tmp` is temporary, so items added or
deleted in production can reset when a serverless instance restarts. Each
instance also has its own `/tmp`, so an item added by one user may not appear
for another user whose request is served by a different instance. Persistence
across refreshes, restarts and users is demonstrated fully in the local
environment, where `data/inventory.json` is written to disk. A database or a
host with a persistent disk would remove this limitation.

## Next.js 16 note

<Keep ONE of the two paragraphs below and delete the other.>

.

Next.js 16 renamed middleware to `proxy.ts`. This project uses `proxy.ts`,
which holds the route-protection logic that the assignment calls
`middleware.ts`.

Cache Components is disabled, because every page depends on the logged-in
user's cookie and is rendered per request.

## AI assistance acknowledgement

I used an AI assistant (Claude) for step-by-step guidance, understanding Next.js concepts, debugging errors, reviewing code, and improving the application. I also received assistance with implementing features, resolving deployment issues, and understanding best practices. I have reviewed the code, understand its functionality, and can explain or modify the implementation when needed.
