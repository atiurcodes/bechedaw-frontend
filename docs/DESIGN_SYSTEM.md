# UI/UX Design System (`web/`)

Design guidelines and component standards for **Bechedaw.com** using **Tailwind CSS**, **shadcn/ui**, and **Framer Motion**.

---

## 1. Visual Identity Goals

- **Unique, Non-Generic Marketplace Identity:** Clean, trustworthy aesthetic tailored to community pre-owned commerce (avoiding generic template looks, excessive gradients, or cluttered layouts).
- **Color Contrast & Accessibility:** High-contrast text/surface pairs meeting WCAG AA standards across light surfaces, badges, and buttons.
- **Unified Design Tokens:**
  - Consistent border radius, card shadows, and section spacing across public pages and all three dashboards.
  - Consistent primary, secondary, and destructive button styles across the entire app.
  - Consistent Bechedaw.com logo and heading hierarchy in navbar, footer, and dashboard headers.

---

## 2. Card & Grid Uniformity

- **Equal-Dimension Cards:** All listing cards and category cards in a grid must maintain **equal height and width** (using CSS Grid + flex-column card bodies with `line-clamp` for titles/descriptions and pinned footer actions).
- **Equal Image Dimensions:** Listing thumbnails and category images must use fixed aspect ratios (e.g., `aspect-[4/3]` or `aspect-square`) with `object-cover`.
- **Condition & Status Badges:** Distinct, consistent semantic badges for:
  - Condition: `new`, `like-new`, `used`, `refurbished`
  - Listing/Order/Payment statuses

---

## 3. Animation & Interaction Guidelines (Framer Motion)

- Use **Framer Motion** purposefully for:
  - Smooth section entrances on the Home page.
  - Subtle hover elevations on listing and category cards.
  - Smooth transitions on modals/drawers and the AI Assistant chat panel.
- Avoid heavy or distracting animations that degrade usability or performance.
- Enable smooth scrolling across anchor/page interactions.

---

## 4. Brand & Social Iconography

- Footer social links **must use the new X logo** (not the legacy Twitter bird).

---

## 5. Responsive Design Requirements

- **Mobile (`< 768px`):**
  - Navbar collapses into a mobile-friendly hamburger menu.
  - Single-column card grids; stacked filter controls.
  - Dashboard sidebar collapses into a slide-over drawer (`Sheet`).
  - Dashboard tables remain usable via horizontal scroll wrappers or responsive card layouts.
- **Tablet (`768px – 1023px`):**
  - 2-column listing/category grids; collapsible dashboard sidebar.
- **Desktop (`>= 1024px`):**
  - 3–4 column listing grids, full-width dashboard layout with persistent sidebar, charts, and data tables.
