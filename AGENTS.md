# Laravel for Rust Application

This is a full-stack Laravel for Rust application with an Inertia + React + TypeScript + Tailwind frontend.

## Project Layout

- `src/app.rs` — Application configuration (`Application::configure()`), migrations, auth, routing, and middleware.
- `src/routes/` — Route definitions (`web.rs`, `api.rs`, `channels.rs`).
- `src/http/handlers/` — Request handlers organized by resource.
- `src/http/middleware/` — Application middleware (including `HandleInertiaRequests`).
- `src/models/` — Database models and factories.
- `src/config/` — Application configuration structs.
- `src/console/` — Console commands.
- `src/events/` & `src/listeners/` — Application events and listeners.
- `database/migrations/` — SQL migrations.
- `resources/js/pages/` — Inertia React page components.
- `tests/` — Feature and direct component tests (`#[laravel::test]`).

## Commands

- Run tests: `cargo test` (filter by name, e.g. `cargo test posts`)
- Run app commands: `laravel <command>` (e.g. `laravel route:list`, `laravel list`, `laravel migrate`), or `cargo run -- <command>` if the `laravel` CLI is not installed
- Lint Rust: `cargo clippy --all-targets`
- Format Rust: `cargo fmt`
- Typecheck frontend: `npm run types:check`
- Frontend tests: `npm run test:ui` (fails if a component in `components/` lacks a Design System sample or a `Section` is missing from `groups`; exemptions live in `resources/js/tests/design-system.test.ts`)
- Lint/format frontend: `npm run check` / `npm run check:fix`
- Build frontend assets: `npm run build` (or `npm run build:ssr` for SSR)

## Conventions

- Check the installed framework docs first. Never guess Laravel for Rust APIs from Laravel PHP or other Rust frameworks—use the `writing-laravel-rust-apps` skill to locate and read the exact Markdown docs for the installed `laravel-rust` version.
- Check sibling files before adding new code and match the application's existing patterns. Be disciplined about creating new folders—organize cleanly by domain, keep a model's factory and policy in the same file as the model, and group small sets of events or listeners together rather than splitting every type into its own file.
- Keep handlers lean and resource-oriented, using standard CRUD actions (`index`, `show`, `create`, `store`, `edit`, `update`, `destroy`). When an operation doesn't fit those verbs, create a focused sub-resource handler module rather than adding custom verb functions to an existing resource.
- Write expressive, direct, idiomatic Rust. Favor clear domain names, short cohesive functions, and shallow structure over layers of indirection (no speculative repositories or abstract wrappers). Use comments sparingly—only for a non-obvious *why*, never to narrate what the code does.
- Decimal display (prices/money) shows the 2 fraction digits only when the fractional part is non-zero (`1,500` not `1,500.00`; `1,500.50` stays) — always format via `formatDecimal` in `resources/js/lib/number.ts`, never plain `toLocaleString()`. Storage and validation stay `decimal(12, 2)`.
- Every page title must use `components/PageHeader.tsx` (`title`, required one-line Indonesian `description` below it, optional `actions` on the right). Never render a bare `<h1>`.
- Every reusable component in `resources/js/components/` (new or changed) must get a live sample in `resources/js/pages/DesignSystem.tsx` (menu Desain Sistem, `/app/desain-sistem`) in the same change, inside the matching `<Group>` (Fondasi, Aksi dan umpan balik, Navigasi dan menu, Form dan input, Data dan daftar) and listed in the `groups` table-of-contents array. Components that only work with server data (`MasterCrud`, `CategoryPicker`) are shown by their static form/panel equivalent plus a note.
- Every mutation (store/update/destroy, login/logout, etc.) must end with a toast. Handlers flash it on the redirect — `.with("status", "Product created.")` for success, `.with("error", "…")` for failure — and `components/Toaster.tsx` (sonner, mounted in both layouts) shows it. Never render ad-hoc flash banners; new layouts must mount `<Toaster />`.
- Reusable React components live one-per-file in `resources/js/components/` (`export default function`, PascalCase, `interface Props`, imported via `@/components/...`). Never redefine a component (e.g. `Field`) per page. Input components wrap `React.ComponentProps<'input'>` and forward the rest. UI text is Indonesian.
- Form inputs: passwords use `PasswordInput` (never `<input type="password">`); numbers use `NumberInput` (`decimals={0}` for stock/quantity; money is `Decimal` on the backend, `string` on the frontend); phones use `PhoneInput` (`Field type="tel"`, stored via `formatPhone` in `lib/phone.ts`). Every select in a transaction form gets quick-add via `QuickSelect`, except selects referencing a transaction (e.g. Invoice).
- Tables always use `components/DataTable.tsx` (full width, search, sortable columns, column picker, CSV/Excel export with `exportName`, action column `fixed: true`). Lists pass `paginator` from `.paginate(list.per_page)...with_query_string()` with `Query<ListQuery>`; never hand-roll pagination or `<table>`.
- Dropdowns/limits use `components/Dropdown.tsx`, never native `<select>`. Hover colors use the `hover-tint` / `hover-row` / `control` utilities in `resources/css/app.css`, never manual `hover:bg-gray-*`. Card/menu/input backgrounds use `bg-surface` (not `bg-white`), primary buttons use `btn-primary`; dark mode is the `dark` class on `<html>`, so use plain gray/teal classes.
- Create/edit forms are two-panel (WordPress-style): `FormLayout` (`main` + sticky `aside`), `FormPanel`, and `FormActions` always first in the aside, inside `AuthLayout width="xl"` (detail pages `md`, tables default). Pages never add their own `mx-auto max-w-*`.
- When adding or changing UI components, colors, or hover standards, update the Design System page (`pages/DesignSystem.tsx`, `/app/desain-sistem`).
- Colors are tokens in `resources/css/app.css`: raw `--palette-*`, then semantic `--color-*` (`primary`, `primary-hover`, `primary-tint`, `accent`, `text`, `text-muted`, `danger`, …). Components read only semantic tokens or Tailwind classes remapped to them (`teal-*` → `--palette-primary-*`); never hardcode hex. User personalization (font, palette, size, density, mode) lives in `lib/appearance.ts` + `AppearanceSettings` (localStorage, applied before render in `views/app.html`) and overrides these tokens.
- Keep tests straightforward and focused on app behavior. Write HTTP feature tests (`app.get`, `app.post`, etc.) with subsystem fakes (`queue::fake`, `mail::fake`, etc.), and test jobs, listeners, and scheduled logic directly in their own test files. Verify changes with real tests rather than throwaway scripts, and do not test framework behavior itself.

## Skills

Load the relevant skill under `.agents/skills/` when working on these areas:

- `writing-laravel-rust-apps` — Locating version-matched framework docs, application structure, resource handlers, action functions, and Rust style.
- `database-and-models` — Models, typed queries, relationships, forward-only migrations, schema builder, and factories.
- `validation-and-input` — Typed request bodies (`Valid<T>`), query structs (`Query<T>`), authorization hooks, and custom rules.
- `auth-and-authorization` — Session/request authentication, auth pages, `#[policy]` structs, and permission checks.
- `queues-and-workflows` — Queued jobs, durable workflows, events, listeners, and scheduled tasks.
- `testing-laravel-rust-apps` — Writing feature tests, database/factory/seeder setup, faking subsystems, and testing jobs and scheduled code directly.
- `inertia-frontend` — Building Inertia v3 + React + TypeScript pages, forms, shared props, and Vite Plus assets.
- `upgrading-laravel-rust` — Upgrading `laravel-rust` to the latest release and applying applicable changes from the bundled `docs/upgrade.md`.
