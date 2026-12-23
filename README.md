# Bechedaw.com — Community Buy & Sell Marketplace (`web/`)

**Bechedaw.com** is a full-stack, role-based community marketplace where users can buy and sell pre-owned goods safely. It replaces fragmented social media buy-and-sell groups with verified sellers, admin-moderated listings, backend-driven search and filtering, Stripe checkout, buyer reviews, MongoDB aggregation analytics, and **Bechedaw Assistant** (an AI shopping assistant powered by Google Gemini).

> **Repository Boundary:** This directory (`web/`) is an **independent Git repository** with its own `package.json`, environment variables, and Vercel deployment. It communicates with the backend (`api/`) strictly over HTTPS REST APIs.

---

## Live URL & Test Credentials

- **Live Site URL:** `https://your-web-domain.vercel.app` *(Update after Vercel deployment)*
- **Backend API URL:** `https://your-api-domain.vercel.app` *(Update after Vercel deployment)*

### Test Credentials (All 3 Roles)
*(Populate with your seeded/created production test accounts before final submission)*
- **Admin:** `admin@bechedaw.com` / `Password123`
- **Seller (Approved):** `seller@bechedaw.com` / `Password123`
- **User (Buyer):** `buyer@bechedaw.com` / `Password123`

---

## Key Features Implemented

- **Public Marketplace & Design System:**
  - Responsive Navbar (search bar, role-aware user dropdown, mobile drawer) and Footer (X logo, newsletter UI).
  - Light, Dark, and System themes (`next-themes`) with a custom Crisp Neutral + Crimson Red token system.
  - Animated Homepage (`framer-motion`): Hero, Featured Listings, How It Works, Popular Categories, Trust & Safety, Testimonials, Seller CTA.
  - Dedicated pages: `/listings` (backend search, category, price range, condition, location, sort, pagination), `/listings/[id]`, `/categories`, `/categories/[id]`, `/about`, `/contact`, `/terms`, `/unauthorized`, and custom `404`.
- **Authentication & Onboarding (Better Auth + JWT):**
  - `/register` with **I want to Buy** (`user`) and **I want to Sell** (`seller` with `pending` approval notice), Cloudinary profile image upload, and password validation.
  - `/login` with session persistence across page reloads.
  - `/become-seller` upgrade application flow.
- **Role-Based Dashboards (`/dashboard`):**
  - **User (Buyer):** Overview, My Orders, Order Details (Mark as Delivered, Leave Review), My Payments, My Reviews, Wishlist, Become a Seller, Profile.
  - **Seller (Approved Gate):** Overview + Revenue Trend chart, My Listings, Create/Edit Listing, My Sales (Mark Shipped/Delivered), My Purchases, Profile.
  - **Admin:** Overview + MongoDB Aggregation charts, Manage Users (ban/unban, promote to seller), Manage Sellers (approve/reject applications), Manage Listings (approve/reject/feature), Manage Categories, Manage Orders (refunds), Transactions, Reviews.
  - **In-App Notification Bell:** Real-time dashboard notification dropdown for listing approvals, seller decisions, orders, payments, and status updates.
- **Stripe Checkout & AI Assistant:**
  - `/checkout/[listingId]`, `/payment/success`, `/payment/cancel`.
  - **Bechedaw Assistant:** Global floating AI shopping assistant grounded in live database listings via `POST /api/ai/chat`.

---

## NPM Packages Used

### Dependencies (`web/package.json`)
- `next` (`16.5.1`) — React framework (App Router)
- `react` & `react-dom` (`19.3.1`) — UI library
- `better-auth` (`^1.7.30`) — Better Auth React client & JWT client plugin
- `framer-motion` — Entrance & scroll-reveal animations
- `lucide-react` (`^1.94.0`) — Iconography
- `next-themes` (`^0.4.6`) — Light / Dark / System theme management
- `react-toastify` (`^11.2.0`) — Toast notifications
- `@base-ui/react` (`^1.9.0`), `shadcn` (`^4.24.1`), `class-variance-authority` (`^0.7.1`), `cn` (`^0.5.2`), `tw-animate-css` (`^1.5.0`) — UI primitives and styling helpers

### Dev Dependencies
- `typescript` (`^5`), `tailwindcss` (`^4`), `@tailwindcss/postcss` (`^4`), `eslint` (`^10`), `eslint-config-next` (`16.5.1`), `prettier` (`^3.10.2`), `prettier-plugin-tailwindcss` (`^0.8.1`), `@types/node`, `@types/react`, `@types/react-dom`

---

## Environment Variables

Create `web/.env` (see `web/.env.example`):

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

---

## Local Development

```bash
npm install
npm run dev
```

Validation commands:
```bash
npm run typecheck
npm run lint
npm run build
```

---

## Documentation Index

- [DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md)
- [ROUTING_AND_PAGES.md](./docs/ROUTING_AND_PAGES.md)
- [COMPONENTS.md](./docs/COMPONENTS.md)
- [AUTH_INTEGRATION.md](./docs/AUTH_INTEGRATION.md)
- [API_INTEGRATION.md](./docs/API_INTEGRATION.md)
- [DASHBOARDS.md](./docs/DASHBOARDS.md)
