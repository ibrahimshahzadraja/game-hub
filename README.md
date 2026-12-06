# GameHub - Game Store

| Item         | Details                    |
| ------------ | -------------------------- |
| Group number | G21                        |
| Topic        | 08 - Game Store            |
| Member 1     | Muhammad Asad (24I-2122)   |
| Member 2     | Ibrahim Shahzad (24I-2076) |
| Member 3     | Khuzaymah Umer (24I-2079)  |

## Description

GameHub is a simple online game store built with Next.js and Tailwind CSS.
Users can browse a catalogue of games, search and filter them by platform, sort by price or rating, add games to a cart and place an order through a validated checkout form.
Games, users and orders are stored in MongoDB through Prisma. Users register, log in, keep a cart, place orders, see their own order history and rate games from 1 to 5 stars.
Sellers add, edit and delete only their own games and see their sales with a 30-day chart. Admins manage every game, see every order and change order status.

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Prisma 6, MongoDB, Next Auth, bcryptjs, zod.

## Roles

| Role   | Can do                                                                                           |
| ------ | ------------------------------------------------------------------------------------------------ |
| USER   | Browse games, keep a cart, place orders, see own orders, cancel own pending orders, rate games   |
| SELLER | Everything a user can, plus add / edit / delete **only their own** games and see their own sales |
| ADMIN  | Everything a user can, plus add / edit / delete every game, see all orders, change order status  |

**Bonus: third role (SELLER).** Sellers have their own pages (`/seller`, `/seller/sales`, `/seller/games/new`, `/seller/games/[id]/edit`) and their own permission: a game has a `sellerId`, and a seller can only change games where `sellerId` is their id. Opening another seller's game shows 404, and the API returns 403.

## Setup

You need Node.js 20+ and a MongoDB database. Mongo DB is hosted on Mongo Atlas but if you want to run it locally, you need to update environment variable for DATABASE_URL.

```bash
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Then open http://localhost:3000. Prisma Studio: `npx prisma studio`.

## Test logins

| Role   | Email           | Password   |
| ------ | --------------- | ---------- |
| ADMIN  | admin@test.com  | Admin@123  |
| SELLER | seller@test.com | Seller@123 |
| USER   | user@test.com   | User@123   |
| USER   | user2@test.com  | User@123   |

`user2` is there to test ownership: log in as `user@test.com` and open one of `user2`'s order ids in `/dashboard/orders/[id]`, and it shows 404.
The seller owns the last 4 games (Cuphead, DOOM Eternal, Hollow Knight, Spider-Man 2). The other games belong to the admin, so a seller opening `/seller/games/<id of another game>/edit` gets 404.

## Database (`prisma/schema.prisma`, ERD in `docs/erd.png`)

| Model     | Notes                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------ |
| User      | name, email (unique), bcrypt password hash, role (`USER` / `SELLER` / `ADMIN`)                               |
| Game      | all game details from A3 (price, features, screenshots, ...), `sellerId`, average `rating` and `ratingCount` |
| Rating    | one user's 1-5 star rating of one game (unique per user + game)                                              |
| Platform  | PC, PlayStation, Xbox, Switch                                                                                |
| Order     | belongs to a user, contact details, total, status                                                            |
| OrderItem | belongs to an order, game title / platform / price copied at time of order                                   |

Relations: **User 1-N Order** (one-to-many), **User (seller) 1-N Game**, **User 1-N Rating**, **Game 1-N Rating**, **Order 1-N OrderItem**, **Game M-N Platform** (many-to-many).
One shared Prisma Client is in `src/lib/prisma.ts`.

## Pages

| Route                     | Access    | What it shows                                                                             |
| ------------------------- | --------- | ----------------------------------------------------------------------------------------- |
| `/`                       | Public    | Home page with hero slideshow, top rated games, platforms                                 |
| `/games`                  | Public    | Game catalogue with search, platform filter and sort                                      |
| `/games/[id]`             | Public    | Game details and star rating (logged-in users can rate), 404 for unknown ids              |
| `/about`                  | Public    | About the store                                                                           |
| `/cart`                   | Public    | Cart (kept in localStorage)                                                               |
| `/login`, `/register`     | Public    | Logged-in users are redirected to their dashboard                                         |
| `/checkout`               | Logged in | Checkout form, saves the order in the database                                            |
| `/dashboard`              | Logged in | The user's own orders                                                                     |
| `/dashboard/orders/[id]`  | Logged in | One of the user's own orders, cancel if pending. 404 for others                           |
| `/admin`                  | Admin     | Stats and all orders, change order status                                                 |
| `/admin/games`            | Admin     | All games with Edit and Delete                                                            |
| `/admin/games/new`        | Admin     | Add a game                                                                                |
| `/admin/games/[id]/edit`  | Admin     | Edit a game                                                                               |
| `/seller`                 | Seller    | The seller's own games with Edit and Delete                                               |
| `/seller/sales`           | Seller    | Sales of the seller's games: totals, daily revenue chart for the last 30 days, sales list |
| `/seller/games/new`       | Seller    | Add a game (it belongs to this seller)                                                    |
| `/seller/games/[id]/edit` | Seller    | Edit one of the seller's own games, 404 for other games                                   |
| `/forbidden`              | Public    | 403 page shown when someone opens `/admin/*` or `/seller/*` without that role             |

## API endpoints

All errors use the shape `{ "error": "message" }`. Status codes: 200/201 success, 400 invalid input, 401 not logged in, 403 not allowed, 404 not found, 500 server error.

| Method   | Path               | Auth | Role                      | Request body                                                                                                                                                               | Response                                                      |
| -------- | ------------------ | ---- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| GET      | `/api/games`       | No   | -                         | Query: `q` (title search), `platform`, `page`, `limit`                                                                                                                     | `{ games, page, limit, total, totalPages }`                   |
| POST     | `/api/games`       | Yes  | ADMIN / SELLER            | `{ title, genre, price, releaseYear, image, description, about, developer, publisher, features[], screenshots[], platforms[] }` (platforms: PC, PlayStation, Xbox, Switch) | 201 + created game                                            |
| GET      | `/api/games/[id]`  | No   | -                         | -                                                                                                                                                                          | Game, or 404                                                  |
| PUT      | `/api/games/[id]`  | Yes  | ADMIN / SELLER (own game) | Same as POST                                                                                                                                                               | Updated game, 403 for another seller's game                   |
| DELETE   | `/api/games/[id]`  | Yes  | ADMIN / SELLER (own game) | -                                                                                                                                                                          | `{ message: "Game deleted." }`, 403 for another seller's game |
| GET      | `/api/orders`      | Yes  | USER (own) / ADMIN (all)  | -                                                                                                                                                                          | List of orders with items                                     |
| POST     | `/api/orders`      | Yes  | USER / ADMIN              | `{ name, email, phone, payment, items: [{ gameId, platform, quantity }] }`                                                                                                 | 201 + created order (prices taken from database)              |
| GET      | `/api/orders/[id]` | Yes  | Owner or ADMIN            | -                                                                                                                                                                          | Order, 403 if it belongs to someone else                      |
| PATCH    | `/api/orders/[id]` | Yes  | ADMIN                     | `{ status: "PENDING" \| "COMPLETED" \| "CANCELLED" }`                                                                                                                      | Updated order                                                 |
| GET/POST | `/api/auth/*`      | -    | -                         | Auth.js login / logout / session routes                                                                                                                                    | -                                                             |

To call protected endpoints from Postman, log in on the website and copy the `authjs.session-token` cookie into the request.
No response contains a password hash: every query uses Prisma `select` to pick the returned fields.

## Server Actions (`src/app/actions/`)

| Action              | File         | Who            | What it does                                          |
| ------------------- | ------------ | -------------- | ----------------------------------------------------- |
| `register`          | `auth.ts`    | Anyone         | Validates, hashes password with bcrypt, creates user  |
| `login`, `logout`   | `auth.ts`    | Anyone         | Auth.js `signIn` / `signOut`                          |
| `rateGame`          | `ratings.ts` | Logged in      | Saves the user's 1-5 star rating, updates the average |
| `placeOrder`        | `orders.ts`  | Logged in      | Creates an order from the cart                        |
| `cancelOrder`       | `orders.ts`  | Owner          | Cancels the user's own pending order                  |
| `updateOrderStatus` | `orders.ts`  | Admin          | Changes any order's status                            |
| `saveGameAction`    | `games.ts`   | Admin / Seller | Creates or updates a game (sellers only their own)    |
| `deleteGame`        | `games.ts`   | Admin / Seller | Deletes a game (sellers only their own)               |

## Security

- **Proxy (`src/proxy.ts`)** is the first check: logged-out users opening `/dashboard/*`, `/admin/*`, `/seller/*` or `/checkout` go to `/login?callbackUrl=...`; logged-in users opening `/login` or `/register` go to their own home (`/admin`, `/seller` or `/dashboard`); non-admins opening `/admin/*` and non-sellers opening `/seller/*` go to `/forbidden`.
- The proxy is not the only check. Every protected page (`requireUser` / `requireAdmin` in `src/lib/session.ts`), Route Handler (`apiUser` in `src/lib/api.ts`) and Server Action checks the session and role again on the server.
- Ownership: order queries always include `userId: session.user.id`, so changing the id in the URL does not show another user's order.
  Games use `checkGameAccess` in `src/lib/games.ts`: admins can change every game, sellers only games with their `sellerId`.
- Passwords are hashed with bcrypt. All input is validated with zod schemas in `src/lib/validation.ts`, shared by the API and the Server Actions.
- Order totals are calculated on the server from database prices, not from the browser.
- Secrets are in `.env` (git ignored). `.env.example` has placeholder values.
- `error.tsx` files show a friendly message and never a stack trace. `loading.tsx` files show skeletons for games, dashboard, admin and seller.
- Ratings are checked on the server (1 to 5 whole stars, logged in only), and each user has one rating per game (unique index), so nobody can rate the same game twice.
- Seller sales only include order items whose game has the seller's own `sellerId`.

## Contribution

| Member    | Work                                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| Asad      | Order API endpoints, seller pages and sales page with bar chart, error and loading pages                   |
| Ibrahim   | Prisma schema, seed script, Auth.js config, register / login / logout, `proxy.ts`, session helpers, navbar |
| Khuzaymah | Games API endpoints, checkout action, user dashboard, admin orders page, error / loading pages             |

## Links

- Repository: https://github.com/ibrahimshahzadraja/game-hub
- Video demo: https://drive.google.com/file/d/1jDIhv9EPQ-frlmMDCOpO-AzmrM64Ld_h/view?usp=sharing
- Vercel deployment: https://game-hub-weld-mu-47.vercel.app/

## AI tools used

- Claude Code: helped with implementing the proxy middleware and prisma setup.
