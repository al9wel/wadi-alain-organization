# AGENTS.md — Architectural Guidelines & Standards

This document defines the permanent architectural rules, coding standards, folder conventions, state management rules, API rules, and RBAC policies for the **Wadi Al-Ain Organization System**.

---

## 1. Architectural Philosophy

1. **Feature-Based Architecture (FBA):**
   * Code is organized by domain in `src/features/<feature-name>`.
   * Global cross-cutting code lives strictly in:
     * `src/app/`: Application-level routing, providers, and global stores (`store/`).
     * `src/components/`: Reusable presentation primitives (`ui/`) and structural layouts (`layout/`).
     * `src/lib/`: Global utilities (`utils.ts`) and API client (`api-client.ts`).
     * `src/hooks/`: Global custom hooks (`useAuth.ts`, `usePermission.ts`).
     * `src/constants/`: Immutable system constants (`roles.ts`, `permissions.ts`, `routes.ts`).
     * `src/types/`: Core TypeScript interfaces (`user.ts`).
     * `src/styles/`: Global Tailwind CSS and fonts.

2. **Clean Code & Separation of Concerns:**
   * **Presentation Layer:** Views and components focus solely on UI and user events.
   * **Hook Layer:** TanStack Query hooks mediate all data retrieval and mutations. Every global store in `src/app/store/` MUST have a dedicated wrapper hook in `src/hooks/`—views, layouts, and guards never import store instances directly.
   * **Client Layer:** Centralized Axios client lives in `src/lib/api-client.ts`.
   * **Store Layer:** All global stores live in `src/app/store/` (e.g. `src/app/store/auth.store.ts`).

3. **Unidirectional Data Flow:**
   $$\text{Page / View} \longrightarrow \text{Query / Mutation Hook} \longrightarrow \text{API Client} \longrightarrow \text{Backend}$$

---

## 2. Directory Structure Conventions

```
src/
├── app/
│   ├── pages/            # Global app pages (Unauthorized.tsx, ErrorState.tsx)
│   ├── providers/        # AppProviders.tsx (QueryClient, Toaster)
│   ├── router/           # React Router v7 configuration (index.tsx, guards.tsx)
│   └── store/            # Global Zustand stores (auth.store.ts with persist)
├── components/
│   ├── common/           # Cross-feature domain components (UserAvatar.tsx)
│   ├── layout/           # Global layouts (PublicLayout, PublicHeader, PublicFooter, DashboardLayout, DashboardNavbar, DashboardSideBar)
│   └── ui/               # Reusable Shadcn UI primitives (button.tsx, card.tsx)
├── constants/            # Immutable declarations (roles.ts, permissions.ts, routes.ts)
├── features/
│   ├── activity-logs/    # Audit logs, stats charts, and record diff history
│   ├── auth/             # Login & mandatory first-login password/email activation
│   ├── departments/      # Departments CRUD, activation/deactivation & department users
│   ├── landing/          # LandingPage.tsx
│   ├── main/             # MainPage.tsx
│   ├── profile/          # Authenticated user profile & avatar management
│   ├── settings/         # SettingsPage.tsx
│   └── users/            # Users CRUD (multi-department, avatar) & user-attachments subfeature
├── hooks/                # Global custom React hooks (useAuth.ts, usePermission.ts)
├── lib/                  # Utilities (utils.ts), Axios client (api-client.ts)
├── styles/               # Global CSS, Tailwind v4 theme, font imports (globals.css)
├── types/                # Core TypeScript interfaces (user.ts)
└── main.tsx              # Application entry point
```

---

## 3. Simplified Authentication & Session Management

1. **One Zustand Auth Store (`src/app/store/auth.store.ts`):**
   * Uses Zustand with `persist` middleware and `localStorage`.
   * Manages only: `user`, `token`, `setUser(user, token?)`, and `logout()`.
   * `isAuthenticated` is NOT stored separately; it is derived as `Boolean(user)`.
   * Automatically restored from storage on page refresh.

2. **One Global `useAuth` Hook (`src/hooks/useAuth.ts`):**
   * The single entry point for components to access authentication state:
     ```ts
     const { user, token, isAuthenticated, setUser, logout } = useAuth();
     ```
   * Components never read or write `localStorage` or Zustand store internals directly.

---

## 4. Simplified Role-Based Access Control (RBAC)

1. **One Roles File (`src/constants/roles.ts`):**
   * Defines the 4 system roles:
     * `ADMIN`
     * `MANAGER`
     * `DATA_ENTRY`
     * `USER`
   * Exports `ROLES`, `Role` type, and `ROLE_LABELS`.

2. **One Permissions File (`src/constants/permissions.ts`):**
   * Defines standard actions (`ACTIONS`):
     * `VIEW_MAIN`
     * `CREATE`
     * `UPDATE`
     * `DELETE`
     * `VIEW_SETTINGS`
   * Exports `ACTIONS`, `Action` type, and `PERMISSIONS` matrix (Action $\rightarrow$ Roles[]):
     * `VIEW_MAIN`: `[ADMIN, MANAGER, DATA_ENTRY]`
     * `CREATE`: `[ADMIN, MANAGER, DATA_ENTRY]`
     * `UPDATE`: `[ADMIN, MANAGER]`
     * `DELETE`: `[ADMIN]`
     * `VIEW_SETTINGS`: `[ADMIN, MANAGER, DATA_ENTRY, USER]`

3. **One Global `usePermission` Hook (`src/hooks/usePermission.ts`):**
   * Reads current user from `useAuth()`.
   * Validates whether user's role is included in `PERMISSIONS[action]`:
     ```ts
     const canDelete = usePermission(ACTIONS.DELETE);
     ```

---

## 5. Routing & Route Protection

* **Centralized Routes (`src/constants/routes.ts`):** Single source of truth.
* **Route Guards (`src/app/router/guards.tsx`):**
  * `ProtectedRoute`: Redirects unauthenticated users to `/auth`. Enforces role requirements when `allowedRoles` are specified.
  * `PublicRoute`: Redirects already-authenticated users to `/dashboard`.
  * Logout flow: Clears store via `logout()` and redirects to `/`.

---

## 6. Coding Standards & TypeScript Rules

* Strict mode is mandatory. Avoid `any` at all times.
* Use `as const` objects instead of TypeScript `enum`.
* Use named exports for components and hooks.
* ESLint rules must not be disabled to hide design flaws.

---

## 7. Backend Contract, Figma Sync & Deployment Guardrails

1. **Never Guess Backend Schemas:**
   * Before building or modifying API integrations, always inspect the actual Laravel backend (`FormRequest`, `Resource`, `DTO`, and migrations) or OpenAPI spec. Never invent request fields, database columns, or response shapes.
   * For Laravel `PUT`/`PATCH` endpoints that accept `multipart/form-data` file uploads (e.g., `POST /users/{id}` with `image` or `POST /users/{id}/attachments/{attachmentId}`), always send a `POST` request with `_method: "PUT"` in `FormData` so PHP parses uploaded files properly.

2. **Figma Design Alignment:**
   * Inspect the project Figma design (`fileKey: h81RraFGUbzdrQWDtiFynz`) via Figma MCP before implementing UI changes, adapting visual layouts to existing Shadcn UI primitives and actual backend capabilities.

3. **Deployment & Repository Hygiene:**
   * Do **not** create `Dockerfile`, `nginx.conf`, `.dockerignore`, or cloud infrastructure configs in this frontend repository (DevOps manages containerization separately). Keep SPA routing configs limited to `vercel.json` and `public/_redirects`.
   * Keep local workspace/agent files (`.agents/`, `*.code-workspace`, `skills-lock.json`) in `.gitignore`. When untracking previously committed local files, always use `git rm --cached` and explicitly confirm to the user that their local files on disk remain untouched.

---

## 8. Reference Codebase Style, Anti-Clutter & UI Ergonomics

1. **Reference Project Alignment:**
   * Use the **File Archiving and Taxpayer Service** codebase (`d:\Full Projects\WEP\File Archiving and Taxpayer Service\file_archiving_and_taxpayer_services_system\src\features`) as the primary reference for coding style, file organization, and component patterns across the entire system—adapting only the visual design and domain-specific requirements of this project.

2. **Consistent Feature Anatomy (No Scattered Files or Mixed Responsibilities):**
   * Every feature must follow the same predictable structure (`pages/`, optional `layouts/`, `components/`, `hooks/`, `api/`).
   * Always keep each UI responsibility in its own focused file: separate pages, tables (`data-table` + `columns` or `*Table`), row actions (`*Actions`), modal wrappers (`*Dialog`), and forms (`*Form`). Never inline full forms inside dialog wrappers or mix unrelated logic in a single file.

3. **Simple, Direct, Human-Readable Code (Zero Over-Engineering):**
   * Write flat, linear, self-explanatory code that any developer can read at a glance. Avoid convoluted state indirections, nested `useMemo`/`Map` chains, hybrid controlled/uncontrolled component boilerplate, or unnecessary `useEffect` state syncing.
   * Keep API modules (`api/*.ts`) thin and declarative (5–10 lines per method). Build request payloads and `FormData` directly in the form submission handler and pass them straight through mutation hooks without bloated mapper functions inside API files. Use `FileReader` for simple local file previews.

4. **Clean Modal Sizing & Zero-Scrollbar UI:**
   * When customizing `DialogContent` width, always include the responsive `sm:` prefix (e.g. `sm:max-w-[660px]`) so it properly overrides the default `sm:max-w-lg`.
   * Design modals with balanced spacing, `min-w-0` on flex/grid children, `overflow-x-hidden`, and hidden scrollbar utilities so neither horizontal nor vertical scrollbars ever deform the UI.
