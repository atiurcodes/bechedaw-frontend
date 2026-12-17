# Dashboard Specifications (`web/`)

Detailed specification for the three role-specific dashboards in **Bechedaw.com**, all sharing a consistent theme, responsive sidebar, header profile section, charts, tables, and confirmation dialogs.

---

## 1. User (Buyer) Dashboard (`/dashboard/user`)

| Route | Section | Required Capabilities |
| :--- | :--- | :--- |
| `/dashboard/user` | Overview | Total Orders placed, Total Amount Spent, Wishlist Count, Recent Orders, Recent Reviews |
| `/dashboard/user/orders` | My Orders | Order ID, listing title, amount, payment status, order status, view details, mark delivered, leave review, optional receipt |
| `/dashboard/user/orders/[id]` | Order Details | Listing details, seller info, amount, payment status, order timeline, "Mark as Delivered" (after shipped), "Leave a Review" (after delivered), download receipt (paid orders) |
| `/dashboard/user/reviews` | My Reviews | View submitted reviews; only allow reviewing `delivered` orders; prevent duplicate reviews |
| `/dashboard/user/become-seller` | Become a Seller | Submit application (`businessName`, `businessDescription`, `nidOrDocument`); show status (`pending`, `approved`, `rejected`); redirect to Seller Dashboard if approved |
| `/dashboard/user/profile` | Profile Management | View & update `name`, `profileImage`, `phone`, `address` |
| `/dashboard/user/wishlist` *(Optional)* | Wishlist | View/remove saved wishlist listings |

---

## 2. Seller Dashboard (`/dashboard/seller`)

> **Access Gate:** Only sellers with `sellerStatus === "approved"` access these tools. Pending or rejected sellers see a clear status page instead.

| Route | Section | Required Capabilities |
| :--- | :--- | :--- |
| `/dashboard/seller` | Overview | Total Listings (`active`, `pending`, `sold`), Total Orders Received, Total Sales Revenue, Pending Shipments, Recent Orders, Revenue Trend Chart |
| `/dashboard/seller/listings` | My Listings | Title, price, status, views, created date; edit & delete (with confirmation dialog; deleting preserves historical orders) |
| `/dashboard/seller/listings/create` | Create Listing | Title, Description, Category, Condition, Price, Location, Images; saved as `pending` for admin approval |
| `/dashboard/seller/listings/[id]/edit` | Edit Listing | Update details/images; handle listings with existing confirmed orders carefully |
| `/dashboard/seller/sales` | My Sales | Orders for seller's listings, buyer info, amount, payment/order status, mark as `shipped` / `delivered` |
| `/dashboard/seller/purchases` | My Purchases | Orders placed by seller as a buyer (same features as User My Orders) |
| `/dashboard/seller/profile` | Profile Management | Business name, business description, contact info, profile image |

---

## 3. Admin Dashboard (`/dashboard/admin`)

| Route | Section | Required Capabilities |
| :--- | :--- | :--- |
| `/dashboard/admin` | Overview | Total Users, Total Sellers (pending + approved), Total Listings (`active`, `pending`, `sold`), Total Orders, Total Revenue, Monthly listing/order trend charts, Popular categories (all via backend MongoDB aggregation) |
| `/dashboard/admin/users` | Manage Users | View all `user` accounts, search by name/email, view user details & orders, ban/unban, promote to seller |
| `/dashboard/admin/sellers` | Manage Sellers | View all `seller` accounts, filter by `sellerStatus` (`pending`, `approved`, `rejected`), review applications, approve/reject, suspend/ban approved sellers, view seller listings & sales |
| `/dashboard/admin/listings` | Manage Listings | View all listings, search/filter/sort, approve/reject pending listings, feature/unfeature, remove inappropriate listings |
| `/dashboard/admin/categories` | Manage Categories | Full CRUD (`name`, `description`, `image`, `isActive`); prevent deleting categories with attached listings |
| `/dashboard/admin/orders` | Manage Orders | View all orders, search by order ID/user, filter by status/paymentStatus/date, view details, handle refunds |
| `/dashboard/admin/transactions` | Manage Transactions | View all payments (transaction ID, order ID, buyer, seller, amount, method, status), monitor platform revenue |
| `/dashboard/admin/reviews` | Manage Reviews | View all reviews, remove abusive or fraudulent reviews (with confirmation dialog) |
