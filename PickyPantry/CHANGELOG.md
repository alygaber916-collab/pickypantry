# CHANGELOG — PickyPantry (Phase II)

## 2026-12-23 — Feature Expansion & Architecture Hardening
| # | Change | Files |
|---|--------|-------|
| 1 | Enforced true server-side SQLite persistence; removed all `localStorage` recipe/message/auth fallbacks | `js/shared.js`, `js/script.js`, `js/recipe.js`, `js/contact.js`, `api/recipes.php` |
| 2 | Added `users` table, `recipes.user_id` FK (with legacy migration), default Admin seeding, and `api/auth.php` (`register`, `login`, `logout`, `me`) using PHP Sessions + `password_hash()` / `password_verify()` | `api/db.php`, `api/auth.php`, `js/shared.js`, `css/style.css` |
| 3 | Enforced ownership- and role-based deletion (`401` unauthenticated, `403` forbidden) on backend and conditional button visibility on frontend | `api/recipes.php`, `js/shared.js`, `js/recipe.js` |
| 4 | Added Related Recipes recommendation engine inside `#detail-modal` ranked by shared category and overlapping pantry staples | `js/shared.js`, `js/recipe.js`, `css/style.css` |
| 5 | Rewrote `about.html` as a product-focused overview and removed all team/student placeholder records | `about.html`, `js/about.js`, `css/style.css` |
| 6 | Deprecated and removed `data_view.html` and `js/data_view.js` plus all navigation/documentation references | `data_view.html` (deleted), `js/data_view.js` (deleted), `index.html`, `js/shared.js`, `README.md`, `docs/DOCUMENTATION.md` |
| 7 | Expanded `data/recipes.json` to 30 recipes with intentional overlapping staple ingredients | `data/recipes.json` |
| 8 | Synced the live React + Express (`node:sqlite`) preview with identical auth, RBAC, recommendations, About rewrite, and 30-recipe SQLite database | `server/app.js`, `server.ts`, `index.js`, `src/*` |

## 2026-12-24 — Pre-Submission Polish
| # | Change | Files |
|---|--------|-------|
| 1 | Added XHTML comments across all pages | `index.html`, `recipe.html`, `about.html`, `contact.html` |
| 2 | Print Recipe prints only the open recipe modal | `css/style.css` |
| 3 | Comma-separated multi-ingredient search with match-count ranking | `js/recipe.js` |
