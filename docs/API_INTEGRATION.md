# API Integration (`web/`)

Standardizes how `web/` communicates with `api/` over HTTPS REST APIs.

> **Consistency Note:** All endpoint paths, query parameters, and response shapes here match [`api/docs/API_REFERENCE.md`](../../api/docs/API_REFERENCE.md).

---

## 1. REST Client Wrapper (`src/lib/api-client.ts`)

- **Base URL:** `process.env.NEXT_PUBLIC_API_URL`
- **JWT Attachment:** Automatically retrieves the current Better Auth JWT and attaches `Authorization: Bearer <jwt>` on protected requests.
- **Error Normalization:** Parses `{ success: false, message, errors }` from `api/` and surfaces toast notifications or inline validation errors.
- **401 / 403 Handling:** Redirects or displays unauthorized feedback without crashing the UI.

---

## 2. Backend-Driven Search, Filtering, Sorting & Pagination (Challenge 2)

`web/` **must never** filter or paginate already-loaded listing arrays in memory.
- `/listings` syncs UI controls with URL search params and calls `GET /api/listings`:
  - `search` (title & description)
  - `category`
  - `minPrice`, `maxPrice`
  - `condition` (`new | like-new | used | refurbished`)
  - `location`
  - `sort` (`price_asc | price_desc | newest | popular`)
  - `page`, `limit`

---

## 3. Domain Endpoint Mapping

| Feature Area | Frontend Action | Backend Endpoint (`api/`) |
| :--- | :--- | :--- |
| Home Featured | Load featured approved listings | `GET /api/listings/featured` |
| Categories | Load active categories | `GET /api/categories` |
| Listing Details | Load listing & increment views | `GET /api/listings/:id` |
| Checkout & Stripe | Create order & Stripe session | `POST /api/orders`, `POST /api/payments/create-checkout-session` |
| Payment Verify | Confirm payment on return | `GET /api/payments/verify/:sessionId` |
| AI Assistant | Send chat prompt | `POST /api/ai/chat` |
| Dashboards | Load role-specific aggregation stats | `GET /api/analytics/user`, `/seller`, `/admin` |
| Notifications *(Proposed)* | Load & mark notifications read | `GET /api/notifications`, `PATCH /api/notifications/:id/read` |

---

## 4. `OPEN DECISION` Impact: Media & Document Uploads

Image and document fields (`listings.images[]`, `users.profileImage`, `categories.image`, `sellerApplications.nidOrDocument`) depend on the unresolved media storage decision in [`api/docs/ARCHITECTURE.md`](../../api/docs/ARCHITECTURE.md). Once resolved, `web/` forms will either upload via presigned/cloud widget and send resulting URLs, or submit multipart data to the chosen upload endpoint.
