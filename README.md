# Bechedaw.com — Frontend Web Application (`web/`)

Frontend web repository for **Bechedaw.com**, a full-stack, role-based community buy-and-sell marketplace for pre-owned goods.

> **Repository Boundary:** This directory (`web/`) is an **independent Git repository** with its own `package.json`, environment variables, and Vercel deployment. It communicates with the backend (`api/`) strictly through HTTPS REST APIs.

---

## 1. Project Overview

**Bechedaw.com** provides a trusted, searchable marketplace where community members can list pre-owned products (after seller verification and listing moderation), browse and filter goods, pay securely via Stripe, leave reviews on delivered orders, and discover items using **Bechedaw Assistant** (AI shopping assistant).

---

## 2. Technology Stack

| Layer | Selected Technology |
| :--- | :--- |
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Animations | Framer Motion |
| Authentication Client | Better Auth Client SDK + JWT (`REQUIRES VERIFICATION`) |
| Deployment | Vercel |

---

## 3. Mandatory vs. Optional Scope

- **Mandatory Features:**
  - Public pages (Home, Browse Listings, Listing Details, Categories, About Us, Contact, 404, Unauthorized).
  - Registration (Buy/Sell role selection), Login, Become a Seller upgrade flow, Better Auth + JWT session persistence on refresh.
  - Role-specific dashboards: User (`/dashboard/user`), Seller (`/dashboard/seller` gated by `sellerStatus = approved`), Admin (`/dashboard/admin`).
  - Backend-driven search, filtering, sorting, and pagination (Challenge 2).
  - Stripe checkout flow & payment history views.
  - **Bechedaw Assistant** AI chat interface (Challenge 1).
  - Skeleton loaders, toast notifications, responsive design, confirmation dialogs, and 20+ meaningful client commits.
- **Optional Features (For Distinction — No Marks):**
  - Wishlist page (`/dashboard/user/wishlist`) / price-drop notifications, PDF receipt download, featured listing promotion, email notifications, real-time messaging.
- **Open Decisions / Unverified Items:**
  - `OPEN DECISION`: Listing `approved` vs `active` status handling.
  - `OPEN DECISION`: Media/document upload integration (`images[]`, `profileImage`, `nidOrDocument`).
  - `REQUIRES VERIFICATION`: Better Auth client token retrieval & cross-origin Vercel session behavior.

---

## 4. Documentation Index

| Document | Purpose |
| :--- | :--- |
| [DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) | Visual identity, Tailwind/shadcn tokens, card uniformity, Framer Motion, and responsive rules |
| [ROUTING_AND_PAGES.md](./docs/ROUTING_AND_PAGES.md) | Complete App Router map, route protection, and Vercel refresh safety |
| [COMPONENTS.md](./docs/COMPONENTS.md) | Layout, listing, AI chat, dashboard, and UI state component architecture |
| [AUTH_INTEGRATION.md](./docs/AUTH_INTEGRATION.md) | Better Auth client, JWT attachment, refresh persistence, and `REQUIRES VERIFICATION` items |
| [API_INTEGRATION.md](./docs/API_INTEGRATION.md) | REST client wrapper, URL-synced search/filter/pagination, and error handling |
| [DASHBOARDS.md](./docs/DASHBOARDS.md) | User, Seller, and Admin dashboard views, charts, and actions |

---

## 5. Requirement Traceability Matrix (Frontend)

| Assignment Requirement | Covered In |
| :--- | :--- |
| Navbar, Footer, Responsive Layout & Brand Identity | [DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md), [COMPONENTS.md](./docs/COMPONENTS.md) |
| All Public, Auth, Checkout & Error Pages (404, Unauthorized) | [ROUTING_AND_PAGES.md](./docs/ROUTING_AND_PAGES.md) |
| Home Page Sections (Hero, Featured, How It Works, Categories, Why Choose, Testimonials, CTA) | [ROUTING_AND_PAGES.md](./docs/ROUTING_AND_PAGES.md), [COMPONENTS.md](./docs/COMPONENTS.md) |
| Authentication, Role Selection & Refresh Persistence | [AUTH_INTEGRATION.md](./docs/AUTH_INTEGRATION.md) |
| User, Seller (Approved Gate) & Admin Dashboards | [DASHBOARDS.md](./docs/DASHBOARDS.md), [ROUTING_AND_PAGES.md](./docs/ROUTING_AND_PAGES.md) |
| Challenge 1: AI Chat UI (loading & error states) | [COMPONENTS.md](./docs/COMPONENTS.md), [API_INTEGRATION.md](./docs/API_INTEGRATION.md) |
| Challenge 2: Backend Search, Filter, Sort, Pagination UI | [API_INTEGRATION.md](./docs/API_INTEGRATION.md), [COMPONENTS.md](./docs/COMPONENTS.md) |
| UI/UX Consistency, Skeletons, Toasts & Confirmation Dialogs | [DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md), [COMPONENTS.md](./docs/COMPONENTS.md) |

---

## 6. Environment Variables & Submission Placeholders

```env
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

### Submission Details (To Be Populated Before Final Submission)
- **Live Site URL:** `TBD`
- **Admin Test Credentials:** `TBD`
- **Seller Test Credentials:** `TBD`
- **User (Buyer) Test Credentials:** `TBD`
- **NPM Packages Used:** `TBD` (populate from `web/package.json` after installation)

---

## 7. Git & Submission Checklist

- [ ] Initialize Git only inside `web/` (never in parent `bechedaw/`).
- [ ] Maintain at least **20 meaningful commits** with descriptive messages.
- [ ] Verify refreshing any private/public route in production does not cause 404 or unwanted login redirects.
