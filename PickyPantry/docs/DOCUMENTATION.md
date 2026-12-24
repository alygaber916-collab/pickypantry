# PickyPantry: Technical Documentation (Phase II)

## Overview
PickyPantry is a multi-user recipe discovery and management platform powered by a centralized SQLite database (`data/pickypantry.db`). Home cooks can search recipes by multiple comma-separated pantry staples, inspect related dishes inside the recipe detail modal, register accounts to publish recipes, print clean recipe cards, and send feedback via the contact form.

## Functional Requirements
1. Browse all server-stored recipes across all users and devices with immediate visibility after refresh.
2. Search by title, description, or comma-separated ingredients (ranked by match count); filter by category and difficulty.
3. Email-based registration, login, logout, and session check (`api/auth.php`).
4. Authenticated users can publish new recipes tied strictly to their `user_id`.
5. Only the recipe owner (`recipe.user_id === user.id`) or an Admin (`user.role === 'admin'`) can delete a recipe (`401` unauthenticated, `403` forbidden).
6. Dynamic Related Recipes engine displaying up to 4 dishes inside the detail modal sharing the same category or overlapping ingredients.
7. Print-only recipe detail view via `@media print`.
8. Server-persisted Contact Us form with client-side and server-side validation.

## Deprecated & Removed Features
- `data_view.html` and `js/data_view.js` (JSON/XML data view page) have been removed along with all navigation links.
- Client-side `localStorage` recipe and message fallbacks have been removed to guarantee a single server-side source of truth.

## Authentication API (`api/auth.php`)
| Action | Method | Description | Status Codes |
|---|---|---|---|
| `?action=me` | `GET` | Returns `{ user }` for active session or `{ user: null }` | `200`, `405` |
| `?action=register` | `POST` | Validates and registers a `user` account with `password_hash()` | `201`, `400`, `409`, `422` |
| `?action=login` | `POST` | Verifies credentials with `password_verify()` and regenerates session ID | `200`, `400`, `401`, `422` |
| `?action=logout` | `POST` | Clears session cookie and destroys server session | `200` |

## Recipes API (`api/recipes.php`)
| Method | Auth | Description | Status Codes |
|---|---|---|---|
| `GET` | Public | Lists all recipes joined with creator name (`authorName`) | `200` |
| `POST` | Required | Validates and inserts a recipe bound to session `user_id` | `201`, `401`, `422` |
| `DELETE ?id={id}` | Owner or Admin | Deletes target recipe after checking ownership/role | `200`, `400`, `401`, `403`, `404` |

## Database Schema (ER Diagram)
```mermaid
erDiagram
  users ||--o{ recipes : creates
  users {
    int id PK
    text name
    text email UK
    text password_hash
    text role "CHECK IN ('user','admin')"
    text created_at
  }
  recipes {
    int id PK
    text title
    text category
    text difficulty
    text prepTime
    int servings
    real rating
    text image
    text description
    text ingredients
    text instructions
    int isUserAdded
    int user_id FK
  }
  messages {
    int id PK
    text name
    text email
    text subject
    text message
    text created
  }
```

## Security Safeguards
- **Password Storage:** `password_hash(..., PASSWORD_DEFAULT)` / `password_verify()` in PHP (and salted `scrypt` + `timingSafeEqual` in the Express preview). `password_hash` is never returned in API responses.
- **SQL Injection Prevention:** Parameterized prepared statements everywhere.
- **XSS Prevention:** `escapeHTML()` on all dynamic vanilla JS DOM inserts and strict `http://`/`https://` image URL checks.
- **Session & CSRF Protection:** `HttpOnly`, `SameSite`, `session.use_strict_mode`, `session_regenerate_id(true)`, and Origin / `X-Requested-With` verification on mutations.

## Resetting / Rebuilding `data/pickypantry.db`
1. Stop any running PHP/Node server process.
2. Delete `PickyPantry/data/pickypantry.db`.
3. Trigger any HTTP request (such as loading `index.html` or `api/recipes.php`).

The bootstrap code recreates all tables, seeds the default Admin account (`PICKYPANTRY_ADMIN_EMAIL` / `PICKYPANTRY_ADMIN_PASSWORD` env overrides supported), and inserts all 30 seed recipes from `data/recipes.json`.
