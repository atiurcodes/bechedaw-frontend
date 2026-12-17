# Component Architecture (`web/`)

Defines the reusable component hierarchy, layout shells, and mandatory UI state patterns.

---

## 1. Layout Components

- **`Navbar`:**
  - Bechedaw.com logo & name, navigation links (`Home`, `Browse Listings`, `Categories`, `About Us`, `Contact`), product search bar.
  - Unauthenticated: `Login` and `Register` buttons.
  - Authenticated: User profile image + dropdown (`Dashboard` role-specific link, `My Listings` only for sellers, `My Orders`, `Profile Settings`, `Logout`).
  - Responsive mobile hamburger menu.
- **`Footer`:**
  - Logo, short description, quick links (`About Us`, `Contact`, `Terms`), contact info, social links (**new X logo**), copyright, and newsletter subscription UI (UI only).
- **`DashboardShell`:**
  - Responsive sidebar (role-specific navigation), top header with user profile section, and full-width main content area.

---

## 2. Domain & Feature Components

- **Home Sections:** `HeroSection`, `FeaturedListings`, `HowItWorks`, `PopularCategories`, `WhyChooseUs`, `TestimonialsSection`, `SellCtaSection`.
- **Marketplace:**
  - `ListingCard` (image, title, short description, price, category, condition badge, seller location, View Details button).
  - `ListingFilters` (search, category, min/max price, condition, location, sort).
  - `PaginationControls`.
  - `ListingGallery`.
- **AI Assistant (`BechedawAssistantWidget`):**
  - Floating or dedicated conversational chat interface with loading indicator, error fallback, and clickable recommended listing cards.
- **Dashboard Shared:**
  - `StatCard`, `AnalyticsChart`, `DataTable` (responsive), `ConfirmDialog` (mandatory for destructive actions like deleting listings, cancelling/refunding orders, banning users).

---

## 3. Mandatory UI States

Every data-driven component must implement:
1. **Loading State:** Skeleton loaders (e.g., Featured Listings, Browse grid, Dashboard cards/tables) and button spinners during auth, listing creation, and payment checkout. Never show blank screens.
2. **Empty State:** Meaningful empty state UI when no listings, orders, or reviews exist.
3. **Error State:** User-friendly inline error messages when API requests fail.
4. **Toast Notifications:** Feedback for all successful and failed mutations (login, register, listing create/edit/delete, order actions, reviews).
