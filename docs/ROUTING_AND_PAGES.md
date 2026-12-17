# Routing & Page Structure (`web/`)

Complete Next.js **App Router** page map, access control rules, and production refresh-safety requirements.

---

## 1. Public & Marketing Routes

| Route | Page | Key Requirements |
| :--- | :--- | :--- |
| `/` | Home Page | Hero ("Start Selling", "Explore Listings"), Featured Listings (dynamic + skeleton + empty state), How Bechedaw.com Works (4 steps), Popular Categories, Why Choose Bechedaw.com, Customer Testimonials (if available), Seller CTA |
| `/listings` | Browse Listings | Search, category, price range, condition, location filters, sorting, and pagination (Challenge 2) |
| `/listings/[id]` | Listing Details | Image gallery, title, description, price, condition, category, location, seller info, Buy Now CTA, Wishlist toggle, Reviews |
| `/categories` | Categories Page | Interactive category grid |
| `/categories/[id]` | Category Listings | Listings filtered by selected category |
| `/about` | About Us | Platform mission and trust model |
| `/contact` | Contact | Contact details and inquiry UI |
| `/terms` | Terms & Conditions | Marketplace terms linked from Footer |

---

## 2. Authentication, Checkout & Error Routes

| Route | Page | Access |
| :--- | :--- | :--- |
| `/login` | Login | Public (redirect if already authenticated) |
| `/register` | Register | Public (includes **Buy** vs **Sell** role selection + password validation) |
| `/become-seller` | Become a Seller | Authenticated `user` (also accessible via `/dashboard/user/become-seller`) |
| `/checkout/[listingId]` | Checkout | Authenticated buyer; confirms shipping details before Stripe redirect |
| `/payment/success` | Payment Success | Authenticated buyer; verifies session status with `api/` |
| `/payment/cancel` | Payment Cancelled | Authenticated buyer |
| `/unauthorized` | Unauthorized Access | Public/Fallback; meaningful message + return home button |
| `not-found.tsx` | Custom 404 | Global custom 404 page + return home button |

---

## 3. Protected Dashboard Routes

### User (Buyer) Dashboard (`/dashboard/user`)
- `/dashboard/user` — Overview
- `/dashboard/user/orders` — My Orders
- `/dashboard/user/orders/[id]` — Order Details
- `/dashboard/user/reviews` — My Reviews
- `/dashboard/user/become-seller` — Become a Seller
- `/dashboard/user/profile` — Profile Management
- *(Note: Section `D` is skipped in the assignment prompt; `/dashboard/user/wishlist` may be added as part of optional Wishlist enhancement.)*

### Seller Dashboard (`/dashboard/seller`)
*Gate: Accessible only when `role === "seller"` AND `sellerStatus === "approved"`. Pending/rejected sellers see a status page instead.*
- `/dashboard/seller` — Overview
- `/dashboard/seller/listings` — My Listings
- `/dashboard/seller/listings/create` — Create Listing
- `/dashboard/seller/listings/[id]/edit` — Edit Listing
- `/dashboard/seller/sales` — My Sales
- `/dashboard/seller/purchases` — My Purchases
- `/dashboard/seller/profile` — Profile Management

### Admin Dashboard (`/dashboard/admin`)
*Gate: Accessible only when `role === "admin"`.*
- `/dashboard/admin` — Overview (Aggregation stats & trend charts)
- `/dashboard/admin/users` — Manage Users
- `/dashboard/admin/sellers` — Manage Sellers
- `/dashboard/admin/listings` — Manage Listings
- `/dashboard/admin/categories` — Manage Categories
- `/dashboard/admin/orders` — Manage Orders
- `/dashboard/admin/transactions` — Manage Transactions
- `/dashboard/admin/reviews` — Manage Reviews
- *(Note: Section `H` is skipped in the assignment prompt.)*

---

## 4. Vercel Refresh & Route Guard Behavior

- **No 404 on Refresh:** Next.js App Router handles all dynamic and nested routes natively on Vercel.
- **No Premature Redirect to `/login`:** When a logged-in user refreshes a private route (e.g., `/dashboard/user/orders`), the route guard must display a **loading skeleton** while Better Auth session/JWT hydration completes, only redirecting to `/login` or `/unauthorized` once auth state is definitively resolved.
