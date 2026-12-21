# Airbnb Clone (`airbnb.co.in`) — Full-Stack Portfolio Project

A production-style full-stack clone of **[Airbnb India](https://www.airbnb.co.in/)** built with **Next.js (App Router) + TypeScript + Tailwind CSS**, **Node.js + Express + Prisma**, and interactive **Leaflet + OpenStreetMap** price-pill maps.

## Key Features Implemented
- **Discovery Homepage (`/`)**: Signature Airbnb header, expanding 3-part Search Pill (`Where` / `Check-in & out` / `Who`), scrollable Category Icon Rail, full **Filters Modal**, **"Display total before taxes"** GST toggle, Currency Switcher (`₹ INR` ↔ `$ USD`), and responsive 4-column card grid with hover image carousels.
- **Split-Screen Map Search (`/search`)**: Synced listing grid + interactive Leaflet map with Airbnb-style `₹` price pills that highlight on hover, mini-card popups, sorting, and mobile Map/List switcher.
- **Listing Detail Page (`/listings/[id]`)**: 5-photo Bento mosaic + fullscreen Photo Tour lightbox, Guest Favourite laurel badge, AirCover protection, Amenities modal, **interactive dual-month Availability Calendar** (blocks booked & host-blocked dates), sticky Booking Widget with server-verified **Indian GST (12%/18%) slab pricing**, **6-category rating breakdown bars**, neighborhood privacy map, Meet your Host card, and Thing to know.
- **Confirm & Pay Checkout (`/book/[listingId]`)**: Two-step server-authoritative checkout flow with `Idempotency-Key`, 15-minute booking holds, Razorpay-style interactive sandbox modal (UPI / Card / Netbanking), confirmation code (`HM...`), and instant DB confirmation.
- **Guest Trips, Reviews & Refunds (`/trips`)**: View upcoming/past/cancelled reservations, policy-based cancellation refund calculator, and verified review submission that atomically recalculates listing ratings.
- **Wishlists (`/wishlists`)** & **Live Guest ↔ Host Inbox (`/messages`)**.
- **Host Dashboard (`/host/dashboard`)**, **Multi-Step "Airbnb your home" Wizard (`/host/listings/new`)** with real drag-and-drop image upload, and **Calendar Date Blocking (`/host/listings/[id]/edit`)**.
- **Security**: Argon2/bcrypt password hashing, short-lived JWT access tokens + rotating HttpOnly refresh cookies, Zod request validation, Helmet headers, CORS, rate limiting, and RBAC owner checks.

## Instant Local Setup

```bash
# 1. Start the Backend API (http://localhost:5000)
npm.cmd --prefix apps/api run dev

# 2. Start the Frontend Web App (http://localhost:3000)
npm.cmd --prefix apps/web run dev
```

*(Database is pre-configured with SQLite via Prisma for zero-dependency local running. For PostgreSQL 16 + Redis production deployment, run `docker compose up -d` and use `apps/api/prisma/schema.postgresql.prisma` with its GiST exclusion constraint.)*

## One-Click Demo Accounts (for Evaluators)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Demo Guest** | `arjun.mehta@example.com` | `Password@123` |
| **Demo Superhost** | `meera.kapoor@example.com` | `Password@123` |

## Architecture
- `apps/api` — Express 5 + TypeScript + Prisma ORM modular monolith (`/api/v1/auth`, `/users`, `/listings`, `/bookings`, `/payments`, `/reviews`, `/wishlists`, `/messages`, `/uploads`)
- `apps/web` — Next.js App Router + Tailwind CSS v4 + Leaflet
- `docker-compose.yml` — Production PostgreSQL 16 + Redis stack
