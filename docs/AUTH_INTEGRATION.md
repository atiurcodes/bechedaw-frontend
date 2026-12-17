# Authentication Integration (`web/`)

Documents how `web/` integrates with **Better Auth + JWT** hosted in `api/`, enforces client-side route guards, and preserves sessions across reloads.

---

## 1. Better Auth Client Architecture

```mermaid
sequenceDiagram
    participant User as Browser (web/)
    participant Guard as AuthProvider / Route Guard
    participant AuthClient as Better Auth Client
    participant API as api/ (/api/auth/*)

    User->>Guard: Navigates or refreshes /dashboard/user
    Guard-->>User: Render Loading Skeleton (isPending = true)
    Guard->>AuthClient: Check active session
    AuthClient->>API: GET /api/auth/get-session
    API-->>AuthClient: Session + User (role, sellerStatus)
    AuthClient->>API: Request JWT (Better Auth JWT Plugin)
    API-->>AuthClient: Signed JWT
    Guard->>Guard: Check role & sellerStatus
    Guard-->>User: Render Dashboard (or redirect to /login or /unauthorized)
```

---

## 2. `REQUIRES VERIFICATION`: Better Auth Client & Cross-Origin Checklist

The following items **must be verified against official Better Auth documentation** before implementation:
1. **`createAuthClient` Configuration:**
   - Exact `baseURL` pointing to `NEXT_PUBLIC_API_URL` and `jwtClient()` plugin setup.
2. **Cross-Origin Credentials on Vercel:**
   - Verify `fetchOptions: { credentials: "include" }` works across `web.vercel.app` and `api.vercel.app` without third-party cookie rejection, and how `authClient.token()` retrieves the JWT for `Authorization: Bearer <jwt>` API requests.
3. **Custom Registration Fields:**
   - Verify passing `role` (`user` vs `seller`) and `profileImage` through `authClient.signUp.email(...)` when `additionalFields` are configured on `api/`.

---

## 3. Registration, Login & Route Protection Rules

- **Registration (`/register`):**
  - Fields: `name`, `email`, `password`, `profileImage`, role selection (`Buy` → `user`, `Sell` → `seller` with `sellerStatus: pending`).
  - Client-side validation (matching backend): min 6 chars, at least 1 uppercase and 1 lowercase letter.
- **Login (`/login`):**
  - Email/password login + optional Google social login; meaningful error messages on invalid credentials.
- **Role & Status Guards:**
  - Unauthenticated access to `/dashboard/*`, `/checkout/*`, `/become-seller` → redirect to `/login`.
  - Wrong role (e.g., `user` visiting `/dashboard/admin`) → redirect to `/unauthorized`.
  - Seller with `sellerStatus !== "approved"` visiting `/dashboard/seller` → render Seller Pending/Rejected Status page (hide listing creation/sales tools).
- **Refresh Persistence:** Never redirect while `isPending === true`; show skeleton loader until auth state resolves.
