# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

MythLand is an online store for 3D-printed figurines of ancient gods and heroes. It also has a built-in guide to their lore and mythology. Right now it is an early Vite + React 19 + TypeScript single-page app scaffold. Routing, the API layer (TanStack Query + Zod), MSW mocks, the layout (header, footer) and the home page are built. The catalog lists mocked figurines with filters, sorting, active filter chips and a "load more" button (below `lg` the filters open in a full-screen dialog); the figurine page has a gallery, variant selection, a "Who is this?" block linking to the character, specs and related figurines; the cart page has quantities, removal with undo and a summary priced by the API; the favorites page lists the saved figurines, with an undo after removal; other pages are placeholders. There is no backend yet.

### Planned architecture

- This repository holds only the frontend (SPA).
- The backend API is a Node.js server that will live in a separate repository (not created yet). The frontend talks to it over HTTP.
- The infrastructure (frontend, backend and related services) will run in Docker.
- Do not put server-side code in this repo. Keep the API base URL configurable rather than hard-coded.
- Main traffic will come from social media, not Google search, so SPA SEO limits are acceptable. Link previews still matter: social crawlers do not run JavaScript. The backend will serve `index.html` with per-page Open Graph meta tags (`og:title`, `og:image`, `og:description`). The frontend's part is stable, slug-based URLs for every figurine and character.
- Lore content (pantheons, gods, heroes) comes from the backend (PostgreSQL), not from files in this repo.

## Git workflow

- When the user asks you to do a task, first create a new branch for it from the current `main` and do the work there. Name the branch after the task in short kebab-case (for example `product-catalog-page`). Do not add type prefixes such as `feat/` or `fix/` to branch names.
- Follow-up requests that belong to the same task stay on that task's branch. If the working tree has uncommitted changes from another task when a new task starts, ask the user what to do with them before switching branches.
- Never run `git commit` or `git push` on your own. Leave changes uncommitted in the working tree and tell the user what changed. The user commits and pushes. Commit or push only when the user explicitly asks in the current request. An earlier approval does not carry over.
- Commit message rules live in `.claude/commands/commit-msg.md` (the `/commit-msg` command). Follow them for every commit message, including when the user asks for a commit without running the command.
- Pull request title and description rules live in `.claude/commands/pr-summary.md` (the `/pr-summary` command). Follow them whenever you write a PR description. Create or update a PR only when the user explicitly asks.
- PRs are squash-merged, and the PR title becomes the commit title on `main`. The squash description is filled from the branch's commit messages (repository setting `squash_merge_commit_message: COMMIT_MESSAGES`), so their short bullets become the commit body. So the PR title must follow the commit message rules: release-please reads it to decide the next version (see Releases).

## Tests

When you create or change functionality, write tests for it where they make sense: logic, data handling, and component behavior. Static markup does not need them.

- Stack: Vitest (configured in the `test` block of `vite.config.ts`, so tests share the app's aliases and plugins) + jsdom + Testing Library (`@testing-library/react`, `@testing-library/user-event`) + jest-dom matchers.
- Test files are named `*.test.ts` / `*.test.tsx` and live next to the code they test (`Carousel/Carousel.test.tsx`).
- Vitest globals are off: import `describe`, `it`, `expect`, `vi` from `vitest` explicitly.
- `src/test/setup.ts` runs before every test file: it registers jest-dom matchers, cleans up the DOM, resets MSW handlers, clears `localStorage` and resets the Zustand stores (favorites, cart) after each test, and stubs `scrollIntoView`, `scrollTo` and `matchMedia` (missing in jsdom). Add new stores to that reset. Shared test helpers go in `src/test/`.
- To test pages and navigation, use `renderRoute(path)` from `@/test/renderRoute`: it renders the real route table in a memory router and returns `user` (userEvent) and `router`. Pages load lazily, so query them with `findBy…` (the async timeout is raised to 3 s in `setup.ts`, because the first lazy import is slow under a full parallel run; do not add per-test timeouts). Pass custom routes as the second argument to test layouts or error boundaries.
- Test behavior, not implementation: query by role and accessible name (`getByRole`), simulate input with `userEvent`, avoid checking class names or internal state.
- Mocks are restored after each test (`restoreMocks`). API calls will be mocked with MSW, not by mocking `fetch` (see Tech stack).
- Make sure a new test fails when the behavior it checks is broken, not only that it passes.

## Commands

- `npm run dev`: start the Vite dev server with HMR
- `npm run build`: type-check with `tsc -b` (project references), then run `vite build` into `dist/`
- `npm run lint`: run ESLint (flat config) over the repo
- `npm run lint:styles`: run Stylelint over `src/**/*.scss`
- `npm run format`: format the whole repo with Prettier
- `npm run format:check`: check formatting without changing files (used in CI)
- `npm run test`: run all tests once (used in CI)
- `npm run test:watch`: run tests in watch mode
- `npm run preview`: serve the production build locally

Before handing work back, run every check script: `format:check`, `lint`, `lint:styles`, `test`, `build`; CI runs the same steps. Fix what fails, and in your summary say which checks you ran and whether they passed. `/pr-summary` does not run the checks again: it fills the PR checklist from these results.

## CI/CD (GitHub Actions)

- `.github/workflows/ci.yml`: runs `npm ci`, `format:check`, `lint`, `lint:styles`, `test` and `build` on pushes to `main` and on pull requests.
- `.github/workflows/deploy.yml`: on every push to `main` (or a manual run), builds with `--base=/<repo-name>/` and deploys `dist/` to GitHub Pages. The base path is set only in CI, so `vite.config.ts` has no `base`. Local dev serves from `/`.
- GitHub Pages is a temporary host with no server-side routing. `deploy.yml` copies `index.html` to `404.html`, so deep links (`/figurines/zeus`) still load the app, and the router's `basename` comes from `import.meta.env.BASE_URL`. In the planned Docker setup, the server handles the SPA fallback.
- `.github/workflows/release-please.yml`: on every push to `main`, runs release-please (see Releases).

## Releases

- Versioning is automated with release-please (`release-please-config.json`, `.release-please-manifest.json`). The version lives in `package.json` and the manifest; do not change it by hand.
- After each merge to `main`, release-please opens or updates one release PR titled `chore(main): release x.y.z`, with the version bump and `CHANGELOG.md`. Merging that PR creates the `vX.Y.Z` tag and the GitHub Release. The user decides when to merge it.
- The version is computed from Conventional Commit titles on `main` (that is, PR titles). Before 1.0.0: `feat` bumps the minor version (0.1.0 → 0.2.0), `fix` and `perf` bump the patch (0.1.0 → 0.1.1), and a breaking change (`feat!:`) also bumps the minor.
- Only `feat`, `fix`, `perf` and `revert` appear in the changelog and trigger a release. `chore`, `docs`, `ci`, `refactor`, `test` and `style` are merged without a release.
- `CHANGELOG.md` is generated: do not edit it by hand. It is excluded from Prettier.
- History before `bootstrap-sha` (the merge of PR #3) is ignored; the first version is 0.1.0.

## Architecture & conventions

- Entry chain: `index.html` → `src/main.tsx` (mounts `<App />` in `StrictMode` on `#root`) → `src/App.tsx`.
- TypeScript uses project references. `tsconfig.json` points to `tsconfig.app.json`, which covers `src/` with browser and Vite client types. It also points to `tsconfig.node.json`, which covers only `vite.config.ts` with Node types. Both are `noEmit`, so Vite does the bundling.
- These compiler flags affect how you write code:
  - `verbatimModuleSyntax`: type-only imports must use `import type`.
  - `erasableSyntaxOnly`: no `enum`, `namespace`, or constructor parameter properties. Use union types or `as const` objects instead.
  - `noUnusedLocals` / `noUnusedParameters`: unused code fails the build.
  - `allowImportingTsExtensions`: imports may include `.ts`/`.tsx` extensions.
- ESLint applies `react-hooks` and `react-refresh` (Vite preset). Files that export components should export only components, or HMR breaks.
- Components are named exports written as arrow functions (`export const App = () => ...`), not default exports.
- Comments: do not write comments that repeat what the code, a name or a type already says (`// Reset`, `// Colors`, `// Placeholder page`, a JSDoc that restates the prop name). Write a comment only when it explains something the code cannot: a non-obvious reason, a constraint or a workaround (for example, why breakpoints are SCSS variables). Keep such comments short.
- Static assets that are served as-is go in `public/` (referenced as `/file`). Imported assets go in `src/assets/`.

## Project structure

```
src/
  app/                    # app shell
    App.tsx               #   creates the browser router
    routes.ts             #   route table (lazy pages, error boundaries)
    RootLayout/           #   header + nav, <main> with the page, footer
    RouteError/           #   error boundary UI
    index.ts
  modules/                # one folder per page / route
    home/
      HomePage.tsx
      HomePage.module.scss
      index.ts
      components/         # components used only by this module
        Carousel/
          Carousel.tsx
          Carousel.module.scss
          index.ts
      hooks/              # hooks used only by this module (when needed)
    catalog/
    figurine/
    lore/
    pantheon/
    character/
    cart/
    checkout/
    not-found/
  features/               # business logic by domain: catalog, lore, favorites, cart, contact, checkout
                          #   (components/, hooks/, api.ts, schemas.ts, store.ts, index.ts)
  shared/                 # domain-agnostic code
    ui/                   #   Button/ButtonLink, Checkbox, Select, Chip, Breadcrumbs, Container, Loader, LoadError, EmptyState, Notice, UndoNotice, PageTitle, icons…
    api/                  #   HTTP client (fetch wrapper)
    lib/                  #   utilities (formatPrice, …)
    config/               #   env and app config
  hooks/                  # app-wide hooks (create only when needed)
  context/                # app-wide React contexts (create only when needed)
  constants/              # app-wide constants (create only when needed)
  styles/                 # _tokens.scss, _mixins.scss, global.scss
  mocks/                  # MSW: handlers.ts, data/, browser.ts (dev), server.ts (tests)
  test/                   # setup.ts, renderRoute.tsx and other test helpers
  assets/
  main.tsx
```

- One module = one page = one route. Do not put several pages in one module.
- Each module folder holds its page component (`HomePage.tsx`) with its styles next to it. A component used only by that module goes in the module's `components/` folder, one folder per component, with its markup and `.module.scss` side by side.
- Every module folder has an `index.ts` that exports its page component; the router imports pages only through it.
- Every component folder has an `index.ts` that re-exports the component (`export { Carousel } from './Carousel';`), so imports read `import { Carousel } from './components/Carousel';`.
- Module folder names are lowercase; multi-word names use kebab-case (`not-found`). Component folders and files use PascalCase (`Carousel/Carousel.tsx`).
- Hooks and utilities used by only one module live in that module (`modules/<name>/hooks/`, `modules/<name>/utils/`). When a hook is needed by two or more modules, move it to `src/hooks/` (or to the matching `features/<domain>/hooks/` if it is domain logic).
- A component needed by two or more modules moves to `shared/ui/` (if domain-agnostic) or to the matching `features/<domain>/components/`.
- Dependencies go one way: `app` → `modules` → `features` → `shared`. Never import upward. A feature imports another feature only through that feature's public `index.ts`.
- Do not create `hooks/`, `context/` or `constants/` (or any other folder) ahead of time; add it when the first file needs it.

## Routes

| Path                    | Module      | Page                                    |
| ----------------------- | ----------- | --------------------------------------- |
| `/`                     | `home`      | Home                                    |
| `/figurines`            | `catalog`   | Catalog (filters: pantheon, type, size) |
| `/figurines/:slug`      | `figurine`  | Figurine                                |
| `/lore`                 | `lore`      | Lore guide: list of pantheons           |
| `/lore/:pantheon`       | `pantheon`  | Gods and heroes of a pantheon           |
| `/lore/:pantheon/:slug` | `character` | Character: story and myths              |
| `/favorites`            | `favorites` | Favorites                               |
| `/cart`                 | `cart`      | Cart                                    |
| `/checkout`             | `checkout`  | Checkout                                |
| `*`                     | `not-found` | 404                                     |

The store and the lore guide link to each other. A figurine page shows a short "Who is this?" block linking to the character's lore page. A character page shows "Figurines of this character". This cross-linking is a core product feature.

## Tech stack

- Routing: React Router v8 in data mode (`createBrowserRouter` + `RouterProvider`, imported from `react-router`). The route table is `src/app/routes.ts`. Pages load lazily through the route's `lazy` property, which returns the named export, so pages keep the no-default-export rule: `lazy: async () => ({ Component: (await import('@/modules/home')).HomePage })`.
- Errors: the root route has an `ErrorBoundary` for layout errors, and a pathless child route wraps all pages with a second `ErrorBoundary`, so a failing page shows `RouteError` inside the layout (header and nav stay).
- Loading: the router loads lazy pages itself, so there is no `Suspense`. The root `HydrateFallback` shows `Loader` while the first page loads, and `RootLayout` shows `Loader` during navigations (`useNavigation().state === 'loading'`).
- Scrolling: `ScrollRestoration` in `RootLayout` opens a new page at the top, returns to the old place on back and forward, and scrolls to `#anchors`. Navigations that only change the current page (catalog filters) pass `preventScrollReset: true`.
- Tab titles: every page renders `<PageTitle title="…" />` from `shared/ui` in each of its states; without `title` it shows the site title, which must match `<title>` in `index.html`.
- Use `Link` / `NavLink` from `react-router` for internal links, never a plain `<a href>`, so navigation stays client-side and respects `basename`.
- Server state: TanStack Query. `src/app/queryClient.ts` sets the defaults: data stays fresh for 60 s, and failed queries are retried up to 2 times, except client errors (`ApiError` with status 4xx). Each feature exposes hooks (`useFigurines`) and a query key factory (`catalogKeys`); components never call `fetch` or the API functions directly.
- Client state (cart): Zustand, persisted to `localStorage`. The cart stores only item identifiers (figurine and variant) and quantities, never prices. Prices and availability always come fresh from the API, because they can change (discounts, variants). The cart page sends the items to `POST /cart/quote` (`useCartQuote`), which returns a line for every item (`available` or `unavailable`) and the summary. The backend must provide this endpoint; until then MSW mocks it. One variant is limited to `MAX_ITEM_QUANTITY` (10) pieces; the backend must check this limit too.
- API: `apiRequest(path, schema, init?)` in `shared/api/` wraps `fetch`: it prefixes `VITE_API_URL` (`apiUrl(path)`), throws `ApiError` (with `status`) for non-2xx responses and parses the JSON with the Zod schema. A feature's `api.ts` calls it with the feature's schema (`apiRequest('/figurines', figurineListSchema)`).
- Mocks: until the backend exists, the API is mocked with MSW (v3) in `src/mocks/`. Handlers build URLs with `apiUrl()`, and mock data is typed with the feature's types, so mocks follow schema changes.
  - Dev: `main.tsx` starts the browser worker only when `import.meta.env.DEV` and `VITE_API_MOCKS=true`, so MSW is dropped from production builds. The `msw/vite` plugin (`worker-only`, dev server only) serves `mockServiceWorker.js`; it is not committed and not deployed.
  - Tests: `src/test/setup.ts` runs the same handlers with `msw/node` and fails on any request without a handler (`onUnhandledFrame: 'error'`). Override a handler in one test with `server.use(...)`; handlers reset after each test.
  - When you add an endpoint, add its handler and mock data together with the feature's `api.ts`.
- Validation: Zod. Use it at every boundary where data enters the app:
  - API responses: each feature defines Zod schemas in `features/<domain>/schemas.ts`, and the API layer parses responses with them, so a backend change fails loudly instead of breaking the UI silently.
  - Form input (checkout, later sign-up/login).
  - Environment config: `shared/config/env.ts` parses `import.meta.env` with a schema when the app starts and throws a readable error listing invalid variables. Read variables only through `env` from `@/shared/config`, never `import.meta.env.VITE_*` directly. Tests get `VITE_API_URL` from `test.env` in `vite.config.ts`.
  - Derive TypeScript types from schemas with `z.infer<typeof schema>` instead of writing them twice.
- Forms: React Hook Form with `@hookform/resolvers` (`zodResolver`), so the Zod schema is the single source of the form's validation rules and its value types.
- API types: once the backend publishes an OpenAPI spec, generate Zod schemas (and the types inferred from them) from it instead of writing them by hand.
- Images: the site is photo-heavy. Use a shared `Image` component with WebP/AVIF, `srcset` and lazy loading.

## Product scope

- Language: Ukrainian only (Ukrainian market). Do not add i18n now. If more languages are needed later, the plan is i18next with language prefixes in URLs (`/en/...`) and translations managed in Phrase.
- Accounts: not now. Planned for later: registration, personal account, order history, and possibly a bonus/loyalty system. Checkout works without an account for now. Do not build account features until asked.
- Themes (dark/light, per-pantheon accents): not now; see Styles.
- Delivery: Nova Poshta only. Checkout has city and branch (warehouse) pickers with autocomplete. Requests go through our backend, never straight from the browser to the Nova Poshta API.
- Payment: the provider is not chosen yet. Keep the payment step in checkout isolated behind its own component and API call, so any provider can be plugged in later.
- Prices: UAH only, formatted with `Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH' })` in one shared helper. Discounts exist: the API returns the current price and, when discounted, the old price. The frontend only displays them; it never calculates prices or discounts.
- Product variants (size, painted or not, material, …) are planned. Details are not defined yet, so do not hard-code a figurine as having a single price or a single option; leave room for variants in data shapes and UI.
- Admin panel: a separate application, not part of this repo. Analytics dashboards live there. This storefront only collects the data (for example UTM tags from social-media links) and sends it to the backend.
- Design: the approved home page mockup and its states spec are a Claude design canvas (private to the user): https://claude.ai/artifact/EoWCWmKJCYmhMX26GyK7RF. Its colors, type and spacing are in `_tokens.scss`. Photos are placeholders (`PhotoPlaceholder`) until the user renders the figurines (Blender).
- Favorites: a list of figurine ids in a persisted Zustand store (`features/favorites`), no account needed. The header shows the count. `/favorites` loads the cards with `GET /figurines?id=…` (repeated `id`, `limit` = their number); ids that the API no longer returns are dropped from the store. The backend must support this filter.
- Contact form (home page): name, email, message, validated with Zod, sent as `POST /contact`. The backend must provide this endpoint; until then MSW mocks it.

## Tooling

In place:

- Prettier (`.prettierrc.json`: no semicolons, single quotes, trailing commas, print width 100), with `eslint-config-prettier` as the last ESLint config so ESLint does not fight it.
- Stylelint (`stylelint.config.js`, based on `stylelint-config-standard-scss`). It enforces the style rules automatically:
  - `scale-unlimited/declaration-strict-value` (`stylelint-declaration-strict-value`): colors, `fill`/`stroke`, font families, font sizes, line heights, letter spacing, margins, paddings, gaps, radii, shadows and z-index must use `var(--…)` (no magic values). Allowed keywords: `inherit`, `initial`, `unset`, `currentColor`, `transparent`, `none`, `auto`, `0`.
  - `unit-disallowed-list: ['rem', 'em']`: `px` only.
  - `declaration-no-important`: no `!important`.
  - `at-rule-disallowed-list: ['import']`: `@use` / `@forward` only.
  - `selector-class-pattern`: camelCase class names.
  - `csstools/value-no-unknown-custom-properties` (`stylelint-value-no-unknown-custom-properties`): every `var(--…)` must be declared in `src/styles/_tokens.scss`, so a typo fails the lint. The plugin reads that file as plain CSS.
- Path alias `@/` → `src/`, set in both `tsconfig.app.json` (`paths`) and `vite.config.ts` (`resolve.alias`); keep them in sync. Use `@/...` for imports across top-level folders; use relative imports only inside one module or feature.
- Node version pinned in `.nvmrc` (24) and `engines` in `package.json`. Both GitHub workflows read `.nvmrc`; Docker must use the same version.
- `.env.example` is committed and lists every variable (`VITE_API_URL`, `VITE_API_MOCKS`). For local dev, copy it to `.env.local`. Real `.env*` files are git-ignored. Add every new variable to `.env.example` and to the schema in `shared/config/env.ts`. The GitHub Pages build reads `VITE_API_URL` from the repository variable `vars.VITE_API_URL` (with a localhost fallback until the backend is deployed).
- `.gitattributes` forces LF line endings on every OS, so Prettier checks pass on Windows too.
- One-way dependency rule (`app` → `modules` → `features` → `shared`) is enforced by ESLint's built-in `no-restricted-imports`, configured per layer in `eslint.config.js`. It rejects:
  - imports from a higher layer (`shared` → `features`/`modules`/`app`, `features` → `modules`/`app`, `modules` → `app`);
  - imports from another module (`modules/home` → `@/modules/catalog`);
  - deep imports into a feature (`@/features/cart/store` instead of `@/features/cart`);
  - relative imports across top-level folders (`../../shared/ui/Loader` instead of `@/shared/ui/Loader`).
- Pre-commit hook: husky (`.husky/pre-commit`) runs lint-staged, which runs ESLint, Stylelint and Prettier on staged files (config in `package.json` → `lint-staged`).

Planned:

- Tests: reuse the dev MSW handlers in tests (comes with the API setup). Add Playwright end-to-end tests later, once checkout exists.

## Accessibility and semantics

- Use semantic HTML: `button` for actions, `a` (router `Link`) for navigation, landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page and a logical heading order, `ul`/`ol` for lists, `form`/`label` for forms. Never put click handlers on `div`/`span` instead of a button or link.
- Every image has `alt`. Figurine and character photos get a meaningful description; purely decorative images get `alt=""`.
- Everything works from the keyboard, with a visible focus state. Do not remove focus outlines without a replacement.
- Form fields have labels, and validation errors are linked to their field (`aria-describedby`, `aria-invalid`).
- `index.html` has `lang="uk"`.
- Component tests query by role and accessible name (`getByRole('button', { name: … })`) where possible; this also checks the semantics.

## Styles

- Use SCSS Modules (the `sass-embedded` package; Vite handles `.module.scss` natively). Do not add a React UI kit or design-system library for now.
- Each component's styles live in a `Component.module.scss` file next to `Component.tsx`. Class names are camelCase (`styles.productCard`). Use `clsx` to combine conditional classes.
- Global styles live in `src/styles/`:
  - `_tokens.scss`: design tokens as CSS custom properties on `:root` (colors, typography, spacing, radii, shadows, z-index, layout, motion). Keep it plain CSS: block comments only, no `//` comments and no Sass features, because Stylelint parses it as CSS to check `var(--…)` names.
  - `_mixins.scss`: shared mixins: `from($breakpoint)` for mobile-first media queries (`xs` 390, `sm` 480, `md` 768, `lg` 1024, `xl` 1280), `below($breakpoint)` for the rare styles a wider screen would have to undo, `visually-hidden`, and `round-button-dark` (round icon buttons of the header, menu and footer). Breakpoint values are SCSS variables here, not CSS custom properties, because `var()` does not work inside media queries. This is the only exception to the tokens-as-CSS-variables rule.
  - `global.scss`: reset (`html`/`body`, `box-sizing` set on `html` and inherited, margins removed from headings, `p`, `ul`, `ol`, `dl` and `dd`; when a page starts using another element with a browser margin, such as `figure`, add it to that reset), base typography and the visible `:focus-visible` outline. It loads the tokens. `src/main.tsx` imports it; it is the only global stylesheet.
- Component styles never load `_tokens.scss` (tokens are global CSS variables already). To use mixins, start the file with `@use '@/styles/mixins' as *;` and write `@include from(md) { … }`.
- Load Sass files only with `@use` / `@forward`. Never use `@import`; it is deprecated.
- No magic values. Colors, spacing, font sizes, line heights, letter spacing, fonts, radii and shadows come only from the tokens (`var(--color-accent)`). If a new value is needed, add it to `_tokens.scss` first, then use it. Stylelint checks this (see Tooling).
- Tokens are CSS custom properties, not SCSS variables, so themes can be added later without touching components. Breakpoints are the only SCSS variables (see `_mixins.scss`).
- Never use `!important`: it breaks later overrides. Raise specificity or fix the cascade instead.
- Do not repeat the reset in components (`margin: 0` on a `p` or heading). Lists keep their padding and markers globally, so UI lists remove them in their own styles.
- Units: use `px` only. Do not use `rem` or `em`.
- No themes for now (no dark/light switching, no per-pantheon accents). Tokens stay CSS custom properties so theming can be added later without rewriting components.
- Fonts are self-hosted via `@fontsource` packages (imported in `main.tsx`), never loaded from Google Fonts or other CDNs. Text fonts must support Cyrillic:
  - `--font-family-base`: Manrope (400–700) for body text and UI.
  - `--font-family-display`: Forum for headings (global `h1`–`h6`) and the logo.
  - Decorative only, never for readable text, always `aria-hidden`: GFS Didot (Greek inscriptions), Noto Sans Runic (runes), Noto Sans Egyptian Hieroglyphs. They carry each pantheon's style; one text font per pantheon was rejected because the stylized options lack Cyrillic.
- Buttons: only `Button` / `ButtonLink` from `shared/ui/Button`, with `variant` `primary` (filled accent), `secondary` (outline) or `text` (accent text without a box, for minor actions such as resetting filters) and `size` `md` or `lg`. Never give one button its own hover/active styles; if a new look is needed, add a variant or modifier there.
- Dark sections set `data-surface="dark"`. Global styles switch the focus ring to gold there, and `secondary` buttons switch to their dark look.
- Interaction states (spec: the "States" artboard of the design canvas):
  - Hover only through the `hover` mixin (`@media (hover: hover)`), so touch screens do not keep a stuck hover.
  - Motion (`transform`, `animation`: lifts, zooms, scale, spinners) only inside `@media (prefers-reduced-motion: no-preference)`. There is no global override for reduced motion, so this rule is what keeps it working.
  - Transitions: `--transition-fast` (200 ms) for UI, `--transition-slow` (300 ms) for decorative elements and photo zoom.
  - Active: darker color and a 1 px press (`translateY(1px)`).
  - Header: below `md` it is one 64 px row (logo, favorites, cart, menu button) and the page links move to the full-screen `MobileMenu` (Radix Dialog); it is not sticky.
  - `BackToTop` (in `RootLayout`) appears after the first screen. A page with a fixed bottom bar sets `--bottom-bar-height` on `body`, and the button moves above the bar.
  - Header navigation: hover changes only the color; the gold bar on the header's bottom border (as wide as the text) appears on `:active` and on the current page (`aria-current="page"` from `NavLink`). Footer links: hover changes the color, underline only on `:active`.
  - Primary hover is a more saturated accent (`--color-accent-hover`) with `--shadow-button-hover`; text stays white.
- Every photo is a link to the material it shows. Cards are clickable as a whole: the title link is stretched over the card with `::after`, and other controls in the card (favorite, add to cart) are separate buttons raised above it with `z-index: var(--z-raised)` (a button inside a link is invalid HTML).
- For complex interactive components (modals, dropdowns, carousels, tooltips), use headless, unstyled Radix UI primitives and style them with SCSS Modules. Dialogs use `@radix-ui/react-dialog` (see `FiltersDialog`).

## Placeholders

- `public/favicon.svg` is a placeholder icon ("M" on the accent color) until there is a logo.
- Product photos are `PhotoPlaceholder` blocks until real renders exist.
- Social links and the contact email (footer, contact section) are placeholders until real accounts exist.
- Footer links to `/account`, `/account/orders`, `/terms`, `/privacy` and `/license` lead to the 404 page until those pages are built.
